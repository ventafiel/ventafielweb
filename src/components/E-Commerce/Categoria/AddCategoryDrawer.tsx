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
      <div>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          <CustomTextField
            label={TraduccionPages(params).Compras.CategoriaDrawer.titulo}
            fullWidth
            placeholder={TraduccionPages(params).Compras.CategoriaDrawer.tituloPlaceholder}
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
          />
          <CustomTextField
            label={TraduccionPages(params).Compras.CategoriaDrawer.slug}
            fullWidth
            placeholder={TraduccionPages(params).Compras.CategoriaDrawer.slugPlaceholder}
            value={formData.slug}
            onChange={e => setFormData({ ...formData, slug: e.target.value })}
          />
          <Grid container spacing={8} alignItems='center'>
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
          </Grid>
          <CustomTextField
            select
            fullWidth
            id='country'
            value={formData.parentCategory}
            onChange={e => setFormData({ ...formData, parentCategory: e.target.value })}
            label={TraduccionPages(params).Compras.CategoriaDrawer.categoriaPrincipal}
            inputProps={{ placeholder: TraduccionPages(params).Compras.CategoriaDrawer.categoriaPrincipalPlaceholder }}
          >
            <MenuItem value='UK'>UK</MenuItem>
            <MenuItem value='USA'>USA</MenuItem>
            <MenuItem value='Australia'>Australia</MenuItem>
            <MenuItem value='Germany'>Germany</MenuItem>
          </CustomTextField>

          <CustomTextField
            label={TraduccionPages(params).Compras.CategoriaDrawer.descripcion}
            rows={4}
            multiline
            fullWidth
            placeholder={TraduccionPages(params).Compras.CategoriaDrawer.descripcionPlaceholder}
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
          />

          <CustomTextField
            select
            fullWidth
            id='country'
            value={formData.selectCategoryStatus}
            onChange={e => setFormData({ ...formData, selectCategoryStatus: e.target.value })}
            label={TraduccionPages(params).Compras.CategoriaDrawer.estado}
            inputProps={{ placeholder: TraduccionPages(params).Compras.CategoriaDrawer.estado }}
          >
            <MenuItem value='UK'>UK</MenuItem>
            <MenuItem value='USA'>USA</MenuItem>
            <MenuItem value='Australia'>Australia</MenuItem>
            <MenuItem value='Germany'>Germany</MenuItem>
          </CustomTextField>

          <div className='flex items-center gap-4'>
            <Button variant='contained' type='submit'>
              {TraduccionPages(params).Compras.CategoriaDrawer.add}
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
