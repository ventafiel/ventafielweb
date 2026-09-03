// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'

import { InsertCategory, UpdateCategory, GetAllPrincipalCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import { useTour } from '@reactour/tour'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: CategoriaTypes | null
  updateTable: () => void
}

type FormDataType = {
  id: number
  nombre: string
  descripcion: string
  imagenUrl: string | null
  isEnable: any
  isCategoria_principal: any
  categoria_principal: number
}

// Vars

const AddCategoryDrawer = ({ open, setOpen, titulo, data, updateTable }: Props) => {
  const { setCurrentStep, currentStep } = useTour()

  console.log(currentStep)

  useEffect(() => {
    if (open && currentStep < 17) {
      setCurrentStep(17)
    }
  }, [open])

  const params = useParams()

  const agregar = TraduccionPages(params).Compras.CategoriaDrawer.tituloAgregar

  const valor = JSON.parse(localStorage.getItem('Values')!)

  //const [categorias, setCategorias] = useState<Array<FormDataType>>([])

  const initialData: FormDataType = {
    id: data?.id || 0,
    nombre: data?.nombre || '',
    descripcion: data?.descripcion || '',
    imagenUrl: data?.imagenUrl || null,
    isEnable: data?.isEnable == undefined ? 1 : data?.isEnable,
    isCategoria_principal: data?.isCategoria_principal == undefined ? 0 : data?.isCategoria_principal,
    categoria_principal: data?.categoria_principal || 0
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(initialData.imagenUrl)
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleReset = () => {
    setOpen(false)

    if (data == undefined || null) {
      setCurrentStep(19)
    } else {
      setCurrentStep(22)
    }

    setFormData({
      id: 0,
      nombre: '',
      descripcion: '',
      imagenUrl: null,
      isEnable: 1,
      isCategoria_principal: 0,
      categoria_principal: 0
    })
    setImageFile(null)
    setImagePreview(null)
    setSubmitError('')
  }

  const uploadImage = async (file: File): Promise<string> => {
    const formulario = new FormData()

    formulario.append('file', file)

    const response = await fetch('/api/Empresa', { body: formulario, method: 'POST' })

    if (!response.ok) throw new Error('No se pudo subir la imagen de la categoría')

    const result = await response.json()
    const imageUrl = result?.url || result

    if (!imageUrl || typeof imageUrl !== 'string') {
      throw new Error('El storage no devolvió una URL válida para la imagen')
    }

    return imageUrl
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setSubmitError('Seleccione un archivo de imagen válido')

      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setSubmitError('')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError('')

    try {
      const imagenUrl = imageFile ? await uploadImage(imageFile) : formData.imagenUrl

      const params = {
        id: formData?.id,
        empresaId: valor.empresaId,
        usuarioid: valor.usuarioid,
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        imagenUrl,
        isEnable: formData.isEnable === 1,
        isCategoria_principal: formData.isCategoria_principal === 1,
        categoria_principal: formData.categoria_principal
      }

      if (titulo === agregar) {
        await InsertCategory(params)
      } else {
        await UpdateCategory(params)
      }

      setOpen(false)

      if (data == undefined || null) {
        setCurrentStep(19)
      } else {
        setCurrentStep(22)
      }

      setFormData(initialData)

      updateTable()
    } catch (error) {
      console.error('Error al enviar el formulario:', error)
      setSubmitError(error instanceof Error ? error.message : 'No se pudo guardar la categoría')
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    GetAllPrincipalCategories(valor.empresaId).then(response => {
      if (Array.isArray(response)) {
        //setCategorias(response)
      }
    })
    setFormData(initialData)
    setImageFile(null)
    setImagePreview(initialData.imagenUrl)
    setSubmitError('')
  }, [open])

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleReset}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{titulo}</Typography>
        <IconButton onClick={handleReset}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div className={data == undefined || null ? 'step-19' : 'step-22'}>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          {/* <CustomTextField
            select
            fullWidth
            className='step-18'
            id='isPrincipal'
            value={formData?.isCategoria_principal ?? 0}
            onChange={e => setFormData({ ...formData, isCategoria_principal: parseInt(e.target.value) })}
            label={TraduccionPages(params).Compras.ComprasSubMenu.Clientes.Esunacategoriaprincipal}
          >
            <MenuItem value={1}>Si</MenuItem>
            <MenuItem value={0}>No</MenuItem>
          </CustomTextField> */}
          <CustomTextField
            label={TraduccionPages(params).Compras.CategoriaDrawer.titulo}
            fullWidth
            placeholder={TraduccionPages(params).Compras.CategoriaDrawer.tituloPlaceholder}
            value={formData?.nombre || ''}
            onChange={e => setFormData({ ...formData, nombre: e.target.value })}
          />
          <Box>
            <Typography variant='body2' sx={{ mb: 2 }}>
              Imagen de la categoría (opcional)
            </Typography>
            {imagePreview && (
              <Box
                component='img'
                src={imagePreview}
                alt='Vista previa de la categoría'
                sx={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 1, mb: 2 }}
              />
            )}
            <div className='flex gap-3'>
              <Button variant='outlined' component='label'>
                {imagePreview ? 'Cambiar imagen' : 'Seleccionar imagen'}
                <input hidden accept='image/*' type='file' onChange={handleImageChange} />
              </Button>
              {imagePreview && (
                <Button
                  variant='tonal'
                  color='error'
                  onClick={() => {
                    setImageFile(null)
                    setImagePreview(null)
                    setFormData(current => ({ ...current, imagenUrl: null }))
                  }}
                >
                  Quitar
                </Button>
              )}
            </div>
          </Box>
          {/* <CustomTextField
            label={TraduccionPages(params).Compras.CategoriaDrawer.slug}
            fullWidth
            placeholder={TraduccionPages(params).Compras.CategoriaDrawer.slugPlaceholder}
            value={formData.slug}
            onChange={e => setFormData({ ...formData, slug: e.target.value })}
          /> */}
          {/*  <Grid container spacing={8} alignItems='center'>
            <Grid item xs={8}>
              <CustomTextField
                label={TraduccionPages(params).Compras.CategoriaDrawer.adjunto}
                fullWidth
                placeholder={TraduccionPages(params).Compras.CategoriaDrawer.adjuntoPlaceholder}
                value={formData.attachment}
                onChange={e => setFormData({ ...formData, attachment: e.target.value })}
              />
            </Grid>
            <Grid item xs={4} className='pt-12'>
              <Button color='primary' variant='tonal' component='label' role={undefined} tabIndex={-1} className='h-9'>
                {TraduccionPages(params).Compras.CategoriaDrawer.elegir}
                <VisuallyHiddenInput type='file' />
              </Button>
            </Grid>
          </Grid> */}
          {/* <CustomTextField
            disabled={formData?.isCategoria_principal === 1}
            select
            fullWidth
            id='categoriaNombre'
            value={formData?.categoria_principal}
            onChange={e => setFormData({ ...formData, categoria_principal: parseInt(e.target.value) })}
            label={TraduccionPages(params).Compras.CategoriaDrawer.categoriaPrincipal}
            SelectProps={{ displayEmpty: true }}
          >
             {categorias.map(option => (
              <MenuItem key={option.id} value={option.id}>
                {option.nombre}
              </MenuItem>
            ))}
          </CustomTextField>*/}

          <CustomTextField
            label={TraduccionPages(params).Compras.CategoriaDrawer.descripcion}
            rows={12}
            multiline
            fullWidth
            placeholder={TraduccionPages(params).Compras.CategoriaDrawer.descripcionPlaceholder}
            value={formData?.descripcion || ''}
            onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
          />

          <CustomTextField
            select
            fullWidth
            id='estado'
            value={formData?.isEnable ?? 0}
            onChange={e => setFormData({ ...formData, isEnable: parseInt(e.target.value) })}
            label={TraduccionPages(params).Compras.CategoriaDrawer.estado}
            inputProps={{ placeholder: TraduccionPages(params).Compras.CategoriaDrawer.estado }}
          >
            <MenuItem value={1}>Activo</MenuItem>
            <MenuItem value={0}>Desactivo</MenuItem>
          </CustomTextField>

          {submitError && <Alert severity='error'>{submitError}</Alert>}

          <div className='flex items-center gap-4'>
            <Button variant='contained' type='submit' disabled={isSubmitting}>
              {TraduccionPages(params).Sorteo.PrimosInstaDialog.botonGuardar}
            </Button>
            <Button variant='tonal' color='error' type='reset' onClick={() => handleReset()}>
              {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default AddCategoryDrawer
