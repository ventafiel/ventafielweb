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
  MenuItem
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { createServicio, getCategoriasServicios } from '@/libs/Autorizaciones/AutorizacionesApi'

type DialogCrearServicioProps = {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

type CategoriaType = {
  id: number
  nombre: string
}

const DialogCrearServicio = ({ open, onClose, onSuccess }: DialogCrearServicioProps) => {
  const [loading, setLoading] = useState(false)
  const [categorias, setCategorias] = useState<CategoriaType[]>([])

  const [formData, setFormData] = useState({
    nombre: '',
    tiempo: '',
    precio: '',
    descripcion: '',
    categoriaId: '',
    activo: true
  })

  useEffect(() => {
    if (open) {
      loadCategorias()
    }
  }, [open])

  const loadCategorias = async () => {
    try {
      const response = await getCategoriasServicios()
      
      setCategorias(response || [])
    } catch (error) {
      console.error('Error al cargar categorías:', error)
    }
  }

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    })
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      // Obtener empresaId del localStorage
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      const servicioData = {
        ...formData,
        empresaId,
        precio: parseFloat(formData.precio),
        categoriaId: parseInt(formData.categoriaId)
      }

      await createServicio(servicioData)

      // Limpiar formulario
      setFormData({
        nombre: '',
        tiempo: '',
        precio: '',
        descripcion: '',
        categoriaId: '',
        activo: true
      })

      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error al crear servicio:', error)
      alert('Error al crear el servicio')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>Crear Nuevo Servicio</DialogTitle>
      <DialogContent>
        <Grid container spacing={4} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              label='Nombre del Servicio'
              value={formData.nombre}
              onChange={handleChange('nombre')}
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

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              label='Tiempo Estimado'
              placeholder='Ej: 1 Hora'
              value={formData.tiempo}
              onChange={handleChange('tiempo')}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              label='Precio'
              type='number'
              value={formData.precio}
              onChange={handleChange('precio')}
              required
            />
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              label='Descripción'
              multiline
              rows={4}
              value={formData.descripcion}
              onChange={handleChange('descripcion')}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              select
              label='Estado'
              value={formData.activo}
              onChange={handleChange('activo')}
            >
              <MenuItem value={true as any}>Activo</MenuItem>
              <MenuItem value={false as any}>Inactivo</MenuItem>
            </CustomTextField>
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
          {loading ? <CircularProgress size={20} /> : 'Crear Servicio'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearServicio
