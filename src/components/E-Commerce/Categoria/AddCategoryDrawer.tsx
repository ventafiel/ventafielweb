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
import Checkbox from '@mui/material/Checkbox'
import ListItemText from '@mui/material/ListItemText'
import InputAdornment from '@mui/material/InputAdornment'
import CircularProgress from '@mui/material/CircularProgress'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'

import { InsertCategory, UpdateCategory, GetAllPrincipalCategories } from '@/libs/Ecommerce/CategoriaRequestApi'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { useTour } from '@reactour/tour'
import { validateCategoryImage } from '@/utils/imageValidation'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: CategoriaTypes | null
  updateTable: () => void
  empresaId?: number
}

type FormDataType = {
  id: number
  nombre: string
  descripcion: string
  imagenUrl: string | null
  isEnable: number
  isCategoria_principal: number
  categoria_principal: number
}

type SucursalOption = {
  empresaid: number
  nombre: string
}

export const extractSucursalIds = (dataObj?: any): number[] => {
  if (!dataObj) return []
  const rawList = dataObj.sucursales || dataObj.sucursalIds || dataObj.empresaIds || dataObj.sucursalesIds

  const ids: number[] = Array.isArray(rawList)
    ? rawList
        .map((item: any) => {
          if (typeof item === 'number') return item
          if (typeof item === 'string') return Number(item)

          if (typeof item === 'object' && item !== null) {
            return Number(item.empresaid ?? item.empresaId ?? item.sucursalid ?? item.sucursalId ?? item.id)
          }

          return NaN
        })
        .filter((id: number) => !isNaN(id) && id > 0)
    : []

  const originId = Number(dataObj.empresaId ?? dataObj.empresaid)

  if (!isNaN(originId) && originId > 0 && !ids.includes(originId)) {
    ids.push(originId)
  }

  return ids
}

const CATEGORY_DESCRIPTION_MAX_LENGTH = 24

// La API puede devolver estados como boolean, numero o texto.
// El select trabaja con 1/0, asi evitamos que true se guarde como false al editar.
const normalizeSelectStatus = (value: unknown, defaultValue = 1) => {
  if (value === undefined || value === null || value === '') return defaultValue

  if (typeof value === 'boolean') return value ? 1 : 0

  if (typeof value === 'number') return value === 1 ? 1 : 0

  if (typeof value === 'string') {
    const normalizedValue = value.trim().toLowerCase()

    return normalizedValue === 'true' || normalizedValue === '1' || normalizedValue === 'activo' ? 1 : 0
  }

  return defaultValue
}

// Vars

const AddCategoryDrawer = ({ open, setOpen, titulo, data, updateTable, empresaId }: Props) => {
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
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))

  // Cuando la tabla tiene una sucursal seleccionada, el drawer debe guardar contra esa empresa/sucursal.
  // Si no se recibe empresaId, se usa la empresa principal del usuario como comportamiento original.
  const empresaIdParaGuardar = empresaId || valor.empresaId

  //const [categorias, setCategorias] = useState<Array<FormDataType>>([])

  const initialData: FormDataType = {
    id: data?.id || 0,
    nombre: data?.nombre || '',
    descripcion: data?.descripcion?.slice(0, CATEGORY_DESCRIPTION_MAX_LENGTH) || '',
    imagenUrl: data?.imagenUrl || null,
    isEnable: normalizeSelectStatus(data?.isEnable, 1),
    isCategoria_principal: normalizeSelectStatus(data?.isCategoria_principal, 0),
    categoria_principal: data?.categoria_principal || 0
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(initialData.imagenUrl)
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])
  const [selectedSucursales, setSelectedSucursales] = useState<number[]>([])
  const [loadingSucursales, setLoadingSucursales] = useState(false)

  const isEditing = Boolean(data?.id)
  const originEmpresaId = isEditing ? Number(data?.empresaId ?? (data as any)?.empresaid ?? 0) : 0

  const handleSucursalesChange = (event: any) => {
    const value = event.target.value as (number | string)[]
    let newSelected: number[] = []

    if (value.includes('all')) {
      if (selectedSucursales.length === sucursales.length) {
        newSelected = isEditing && originEmpresaId > 0 ? [originEmpresaId] : []
      } else {
        newSelected = sucursales.map(s => s.empresaid)
      }
    } else {
      newSelected = value.map(Number).filter(id => !isNaN(id))
    }

    if (isEditing && originEmpresaId > 0 && !newSelected.includes(originEmpresaId)) {
      newSelected.push(originEmpresaId)
    }

    setSelectedSucursales(newSelected)
  }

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

    setSelectedSucursales([])
    setImageFile(null)
    setImagePreview(null)
    setSubmitError('')
  }

  const uploadImage = async (file: File): Promise<string> => {
    const formulario = new FormData()

    formulario.append('file', file)

    const response = await fetch(imageUploadRoutes.Empresa, { body: formulario, method: 'POST' })

    if (!response.ok) throw new Error('No se pudo subir la imagen de la categoría')

    const result = await response.json()
    const imageUrl = result?.url || result

    if (!imageUrl || typeof imageUrl !== 'string') {
      throw new Error('El storage no devolvió una URL válida para la imagen')
    }

    return imageUrl
  }

  const selectImage = async (file?: File) => {
    if (!file) return

    try {
      await validateCategoryImage(file)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'La imagen debe medir exactamente 640 × 360 píxeles')

      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setSubmitError('')
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    event.target.value = ''
    void selectImage(file)
  }

  const handleImageDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    void selectImage(event.dataTransfer.files?.[0])
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError('')

    try {
      const imagenUrl = imageFile ? await uploadImage(imageFile) : formData.imagenUrl

      const originId = isEditing
        ? originEmpresaId
        : (selectedSucursales[0] || empresaIdParaGuardar)

      const finalSucursales = [...selectedSucursales]

      if (originId > 0 && !finalSucursales.includes(originId)) {
        finalSucursales.push(originId)
      }

      const params = {
        id: formData?.id,
        
        // Si se edita se preserva la sucursal de origen de la categoria, si es nueva se usa la seleccionada o la del filtro
        empresaId: originId || empresaIdParaGuardar,
        usuarioid: valor.usuarioid,
        nombre: formData.nombre,
        descripcion: formData.descripcion.slice(0, CATEGORY_DESCRIPTION_MAX_LENGTH),
        imagenUrl,
        isEnable: formData.isEnable === 1,
        isCategoria_principal: formData.isCategoria_principal === 1,
        categoria_principal: formData.categoria_principal,
        sucursales: finalSucursales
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
      
      const errorMsg =
        TraduccionPages(params)?.Compras?.CategoriaDrawer?.errorOperacion || 'No pudo realizarse la operación'

      setSubmitError(errorMsg)
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (!open) return

    const rnc = valor?.rnc

    if (!rnc) return

    setLoadingSucursales(true)
    GetSucursales({ rnc, status: 'ACT' })
      .then(response => {
        const list = Array.isArray(response)
          ? response
          : (response?.data && Array.isArray(response.data) ? response.data : [])

        let mapped: SucursalOption[] = list
          .map((s: any) => ({
            empresaid: Number(s.empresaid ?? s.EmpresaID ?? s.id ?? s.SucursalID),
            nombre: s.nombre || s.Nombre || 'Sucursal'
          }))
          .filter((s: SucursalOption) => !isNaN(s.empresaid) && s.empresaid > 0)

        if (isBranchLimited) {
          mapped = mapped.filter(s => s.empresaid === Number(valor.userSucursal))
        } else {
          const currentOrigin = isEditing ? Number(data?.empresaId ?? (data as any)?.empresaid ?? 0) : 0

          if (isEditing && currentOrigin > 0 && !mapped.some(s => s.empresaid === currentOrigin)) {
            const originName = valor?.empresaName || valor?.empresa || valor?.nombreEmpresa || 'Sucursal principal'

            mapped.unshift({
              empresaid: currentOrigin,
              nombre: originName
            })
          }
        }

        setSucursales(mapped)
      })
      .catch(error => {
        console.error('Error al cargar sucursales:', error)
        setSucursales([])
      })
      .finally(() => {
        setLoadingSucursales(false)
      })
  }, [open, valor?.rnc, data?.empresaId, (data as any)?.empresaid, empresaIdParaGuardar, isEditing, isBranchLimited, valor?.userSucursal])

  useEffect(() => {
    GetAllPrincipalCategories(empresaIdParaGuardar).then(response => {
      if (Array.isArray(response)) {
        //setCategorias(response)
      }
    })

    const currentForm: FormDataType = {
      id: data?.id || 0,
      nombre: data?.nombre || '',
      descripcion: data?.descripcion?.slice(0, CATEGORY_DESCRIPTION_MAX_LENGTH) || '',
      imagenUrl: data?.imagenUrl || null,
      isEnable: normalizeSelectStatus(data?.isEnable, 1),
      isCategoria_principal: normalizeSelectStatus(data?.isCategoria_principal, 0),
      categoria_principal: data?.categoria_principal || 0
    }

    const currentOrigin = isEditing ? Number(data?.empresaId ?? (data as any)?.empresaid ?? 0) : 0
    let initialBranches = isEditing ? extractSucursalIds(data) : []

    if (isBranchLimited) {
      initialBranches = [Number(valor.userSucursal)]
    } else if (isEditing && currentOrigin > 0 && !initialBranches.includes(currentOrigin)) {
      initialBranches.push(currentOrigin)
    }

    setFormData(currentForm)
    setSelectedSucursales(initialBranches)
    setImageFile(null)
    setImagePreview(data?.imagenUrl || null)
    setSubmitError('')
  }, [open, data, isEditing, empresaIdParaGuardar, isBranchLimited, valor?.userSucursal])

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
          {submitError && <Alert severity='error'>{submitError}</Alert>}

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
            <Box
              component='label'
              onDragOver={(event: React.DragEvent<HTMLLabelElement>) => event.preventDefault()}
              onDrop={handleImageDrop}
              sx={{
                minHeight: 270,
                border: '1px dashed',
                borderColor: 'divider',
                borderRadius: 1.5,
                px: 3,
                py: 4,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                overflow: 'hidden'
              }}
            >
              <input hidden accept='.webp,.jpg,.jpeg,.png' type='file' onChange={handleImageChange} />
              {imagePreview ? (
                <>
                  <Box
                    component='img'
                    src={imagePreview}
                    alt='Vista previa de la categoría'
                    sx={{ width: 150, height: 150, objectFit: 'cover', borderRadius: 1.5, mb: 3 }}
                  />
                  <Typography color='primary' fontWeight={600}>
                    Explorar otra imagen
                  </Typography>
                </>
              ) : (
                <>
                  <Box
                    sx={{ bgcolor: 'action.hover', borderRadius: 1.5, p: 2, mb: 3, display: 'flex' }}
                  >
                    <i className='tabler-upload text-2xl' />
                  </Box>
                  <Typography color='text.primary' sx={{ mb: 1 }}>
                    Arrastre y suelte su imagen aquí
                  </Typography>
                  <Typography variant='body2'>640 × 360 px · WebP, JPG o PNG</Typography>
                  <Typography variant='body2' sx={{ my: 2 }}>o</Typography>
                  <Box sx={{ bgcolor: 'rgba(255, 159, 67, 0.16)', color: 'warning.main', px: 4, py: 2, borderRadius: 1, fontWeight: 600 }}>
                    Explorar imagen
                  </Box>
                </>
              )}
            </Box>
            {imagePreview && (
              <Button
                fullWidth
                variant='text'
                color='error'
                sx={{ mt: 1 }}
                onClick={() => {
                  setImageFile(null)
                  setImagePreview(null)
                  setFormData(current => ({ ...current, imagenUrl: null }))
                }}
              >
                Quitar imagen
              </Button>
            )}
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
            inputProps={{ maxLength: CATEGORY_DESCRIPTION_MAX_LENGTH }}
            onChange={e =>
              setFormData({
                ...formData,
                descripcion: e.target.value.slice(0, CATEGORY_DESCRIPTION_MAX_LENGTH)
              })
            }
          />

          <CustomTextField
            select
            fullWidth
            id='sucursales'
            label='Sucursales'
            value={selectedSucursales}
            onChange={handleSucursalesChange}
            disabled={loadingSucursales || isBranchLimited}
            InputProps={{
              endAdornment: loadingSucursales ? (
                <InputAdornment position='end' sx={{ mr: 6 }}>
                  <CircularProgress size={20} />
                </InputAdornment>
              ) : null
            }}
            SelectProps={{
              multiple: true,
              renderValue: (selected: any) => {
                const sel = (selected as number[]) || []

                if (sel.length === 0) return 'Seleccionar sucursales'
                if (sucursales.length > 0 && sel.length === sucursales.length) return 'Todas las sucursales'

                const defaultOriginName = valor?.empresaName || valor?.empresa || valor?.nombreEmpresa || 'Sucursal principal'

                return sel
                  .map(id => {
                    const match = sucursales.find(s => s.empresaid === id)

                    return match?.nombre || (id === originEmpresaId ? defaultOriginName : 'Sucursal')
                  })
                  .filter(Boolean)
                  .join(', ')
              }
            }}
          >
            {sucursales.length > 0 && (
              <MenuItem value='all'>
                <Checkbox
                  checked={sucursales.length > 0 && selectedSucursales.length === sucursales.length}
                  indeterminate={selectedSucursales.length > 0 && selectedSucursales.length < sucursales.length}
                />
                <ListItemText primary='Seleccionar todas' />
              </MenuItem>
            )}
            {sucursales.map(s => {
              const isOrigin = isEditing && originEmpresaId > 0 && s.empresaid === originEmpresaId

              return (
                <MenuItem
                  key={s.empresaid}
                  value={s.empresaid}
                  disabled={isOrigin}
                  sx={isOrigin ? { opacity: 0.65, cursor: 'not-allowed' } : undefined}
                >
                  <Checkbox
                    checked={isOrigin || selectedSucursales.includes(s.empresaid)}
                    disabled={isOrigin}
                  />
                  <ListItemText
                    primary={
                      <span>
                        {s.nombre}
                        {isOrigin && !s.nombre.toLowerCase().includes('principal') && (
                          <Typography
                            component='span'
                            variant='caption'
                            sx={{ ml: 2, fontStyle: 'italic', color: 'text.secondary' }}
                          >
                            (Principal)
                          </Typography>
                        )}
                      </span>
                    }
                  />
                </MenuItem>
              )
            })}
          </CustomTextField>

          <CustomTextField
            select
            fullWidth
            id='estado'
            value={formData?.isEnable ?? 1}
            onChange={e => setFormData({ ...formData, isEnable: Number(e.target.value) })}
            label={TraduccionPages(params).Compras.CategoriaDrawer.estado}
            inputProps={{ placeholder: TraduccionPages(params).Compras.CategoriaDrawer.estado }}
          >
            <MenuItem value={1}>Activo</MenuItem>
            <MenuItem value={0}>Desactivo</MenuItem>
          </CustomTextField>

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
