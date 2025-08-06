// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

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
  const modificar = TraduccionPages(params).Compras.CategoriaDrawer.tituloModificar

  const valor = JSON.parse(localStorage.getItem('Values')!)

  //const [categorias, setCategorias] = useState<Array<FormDataType>>([])

  const initialData: FormDataType = {
    id: data?.id || 0,
    nombre: data?.nombre || '',
    descripcion: data?.descripcion || '',
    isEnable: data?.isEnable == undefined ? 1 : data?.isEnable,
    isCategoria_principal: data?.isCategoria_principal == undefined ? 0 : data?.isCategoria_principal,
    categoria_principal: data?.categoria_principal || 0
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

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
      isEnable: 1,
      isCategoria_principal: 0,
      categoria_principal: 0
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      const params = {
        id: formData?.id,
        empresaId: valor.empresaId,
        usuarioid: valor.usuarioid,
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        isEnable: formData.isEnable === 1,
        isCategoria_principal: formData.isCategoria_principal === 1,
        categoria_principal: formData.categoria_principal
      }

      if (titulo === agregar) {
        await InsertCategory(params)
      } else titulo === modificar

      {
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
    }
  }

  useEffect(() => {
    GetAllPrincipalCategories(valor.empresaId).then(response => {
      if (Array.isArray(response)) {
        //setCategorias(response)
      }
    })
    setFormData(initialData)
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

          <div className='flex items-center gap-4'>
            <Button variant='contained' type='submit'>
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
