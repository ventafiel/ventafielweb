// React Imports
import { useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import { styled } from '@mui/material/styles'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { Grid } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1
})

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: CategoriaTypes
}

type FormDataType = {
  title: string
  slug: string
  attachment: string
  parentCategory: string
  description: string
  selectCategoryStatus: string
}

// Vars

const AddCategoryDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const params = useParams()

  const initialData: FormDataType = {
    title: data?.categoria || '',
    slug: '',
    attachment: data?.imagenCategoria || '',
    parentCategory: '',
    description: data?.categoriaDescripcion || '',
    selectCategoryStatus: ''
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setFormData(initialData)
  }

  const handleReset = () => {
    setOpen(false)
    setFormData({
      title: '',
      slug: '',
      attachment: '',
      parentCategory: '',
      description: '',
      selectCategoryStatus: ''
    })
  }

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
      <div className='flex flex-col gap-6 p-6'>
        <Grid container spacing={8} alignItems='center'>
          <Grid item xs={12} className='pt-12'>
            <Typography variant='h5'>Solicitud No.62684</Typography>
          </Grid>
          <Grid item xs={12} className='pt-12'>
            <Typography variant='h5'>Creada por Anderson Gomez</Typography>
          </Grid>
          <Grid item xs={12} className='pt-12'>
            <Typography variant='h5'>Estado: Confirmada</Typography>
          </Grid>
          <Grid item xs={12} className='pt-12'>
            <Typography variant='h5'>Fecha Registro: 4/11/2024</Typography>
          </Grid>
          <Grid item xs={12} className='pt-12'>
            <Typography variant='h5'>Fecha cierre: 5/14/2024</Typography>
          </Grid>
          <Grid item xs={12} className='pt-12'>
            <Typography variant='h5'>Referencia: Prueba</Typography>
          </Grid>
          <Grid item xs={12} className='pt-12'>
            <Typography variant='h5'>Comentario: Prueba</Typography>
          </Grid>
        </Grid>
        <div className='flex items-center gap-4 pt-12'>
          <Button variant='tonal' color='error' type='reset' onClick={() => handleReset()}>
            Cancelar
          </Button>
        </div>
      </div>
    </Drawer>
  )
}

export default AddCategoryDrawer
