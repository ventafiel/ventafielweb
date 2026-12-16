'use client'

import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  CircularProgress,
  MenuItem,
  Box,
  Typography,
  Avatar
} from '@mui/material'
import { useDropzone } from 'react-dropzone'
import CustomTextField from '@/@core/components/mui/TextField'
import { createServicio, updateServicio, getCategoriasServicios } from '@/libs/Autorizaciones/AutorizacionesApi'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type DialogCrearServicioProps = {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  editData?: {
    servicioAutorizacionesID?: number
    nombreServicio?: string
    descripcionServicio?: string
    categoriaServicioId?: number
    tiempoDisponible?: number
    precio?: number
    imagesUrl?: string | null
    estatus?: string | null
  } | null
}

type CategoriaType = {
  id: number
  nombre: string
}

const DialogCrearServicio = ({ open, onClose, onSuccess, editData }: DialogCrearServicioProps) => {
  const [loading, setLoading] = useState(false)
  const [categorias, setCategorias] = useState<CategoriaType[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [imageUrl, setImageUrl] = useState<string>('')

  const [formData, setFormData] = useState({
    nombre: '',
    tiempo: '',
    precio: '',
    descripcion: '',
    categoriaId: '',
    estatus: 'INA'
  })

  useEffect(() => {
    if (open) {
      loadCategorias()

      if (editData) {
        // Cargar datos para edición
        setFormData({
          nombre: editData.nombreServicio || '',
          tiempo: editData.tiempoDisponible?.toString() || '',
          precio: editData.precio?.toString() || '',
          descripcion: editData.descripcionServicio || '',
          categoriaId: editData.categoriaServicioId?.toString() || '',
          estatus: editData.estatus || 'INA'
        })
        setImageUrl(editData.imagesUrl || '')
        setImagePreview(editData.imagesUrl || '')
        setImageFile(null)
      } else {
        // Limpiar formulario para creación
        setFormData({
          nombre: '',
          tiempo: '',
          precio: '',
          descripcion: '',
          categoriaId: '',
          estatus: 'INA'
        })
        setImageUrl('')
        setImagePreview('')
        setImageFile(null)
      }
    }
  }, [open, editData])

  const loadCategorias = async () => {
    try {
      const response = await getCategoriasServicios()

      setCategorias(response || [])
    } catch (error) {
      // Error al cargar categorías
    }
  }

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    })
  }

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData()

    formData.append('file', file)

    try {
      const response = await fetch(imageUploadRoutes.Empresa, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Error uploading file')
      }

      const result = await response.json()

      return result?.url || result
    } catch (error) {
      throw error
    }
  }

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: async (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]

        setImageFile(file)

        // Crear preview
        const reader = new FileReader()

        reader.onloadend = () => {
          setImagePreview(reader.result as string)
        }

        reader.readAsDataURL(file)
      }
    }
  })

  const handleSubmit = async () => {
    setLoading(true)

    try {
      // Obtener empresaId del localStorage
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      // Subir imagen si hay un archivo nuevo
      let finalImageUrl = imageUrl

      if (imageFile !== null) {
        finalImageUrl = await uploadFile(imageFile)
      }

      const servicioData = {
        empresaId,
        nombreServicio: formData.nombre,
        descripcionServicio: formData.descripcion,
        categoriaServicioId: parseInt(formData.categoriaId),
        tiempoDisponible: parseInt(formData.tiempo) || 0,
        precio: parseFloat(formData.precio) || 0,
        imagesUrl: finalImageUrl || '',
        estatus: formData.estatus
      }

      if (editData && editData.servicioAutorizacionesID) {
        // Modo edición
        await updateServicio(editData.servicioAutorizacionesID, servicioData)
      } else {
        // Modo creación
        await createServicio(servicioData)
      }

      // Limpiar formulario
      setFormData({
        nombre: '',
        tiempo: '',
        precio: '',
        descripcion: '',
        categoriaId: '',
        estatus: 'INA'
      })
      setImageUrl('')
      setImagePreview('')
      setImageFile(null)

      onSuccess()
      onClose()
    } catch (error) {
      alert(editData ? 'Error al actualizar el servicio' : 'Error al crear el servicio')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>{editData ? 'Editar Servicio' : 'Crear Servicio'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={8}>
            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Nombre del Servicio'
                  placeholder='Secado'
                  value={formData.nombre}
                  onChange={handleChange('nombre')}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Tiempo'
                  placeholder='1 Hora'
                  value={formData.tiempo}
                  onChange={handleChange('tiempo')}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Precio'
                  type='text'
                  placeholder='$500'
                  value={formData.precio === '' ? '' : String(formData.precio)}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');

                    setFormData({ ...formData, precio: val });
                  }}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  select
                  label='Categoría'
                  value={formData.categoriaId}
                  onChange={handleChange('categoriaId')}
                  required
                >
                  {categorias.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.nombre}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>

              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  label='Descripción'
                  multiline
                  rows={4}
                  placeholder='Descripción...'
                  value={formData.descripcion}
                  onChange={handleChange('descripcion')}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  select
                  label='Estado'
                  value={formData.estatus}
                  onChange={handleChange('estatus')}
                >
                  <MenuItem value="ACT">Activo</MenuItem>
                  <MenuItem value="INA">Inactivo</MenuItem>
                </CustomTextField>
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Box
              {...getRootProps()}
              sx={{
                border: '2px dashed #ccc',
                borderRadius: 2,
                p: 4,
                textAlign: 'center',
                cursor: 'pointer',
                minHeight: '274px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                '&:hover': {
                  borderColor: '#999',
                  backgroundColor: '#f5f5f5'
                }
              }}
            >
              <input {...getInputProps()} />
              {imagePreview || imageUrl ? (
                <Box sx={{ textAlign: 'center' }}>
                  <img
                    src={imagePreview || imageUrl}
                    alt='Preview'
                    style={{
                      maxWidth: '100%',
                      maxHeight: '200px',
                      borderRadius: '8px',
                      marginBottom: '1rem'
                    }}
                  />
                  <Typography variant='body2' color='text.secondary'>
                    Click para cambiar la imagen
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center' }}>
                  <Avatar
                    variant='rounded'
                    sx={{
                      width: 60,
                      height: 60,
                      backgroundColor: '#f5f5f5',
                      marginBottom: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <i className='tabler-camera-plus' style={{ fontSize: '32px', color: '#999' }} />
                  </Avatar>
                  <Typography variant='body1' sx={{ mb: 1 }}>
                    Insertar Imagen
                  </Typography>
                  <Button variant='contained' color='primary' size='small'>
                    Buscar Archivo
                  </Button>
                </Box>
              )}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant='contained'
          disabled={loading || !formData.nombre || !formData.categoriaId || !formData.precio}
        >
          {loading ? <CircularProgress size={20} /> : editData ? 'Guardar' : 'Crear Servicio'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearServicio
