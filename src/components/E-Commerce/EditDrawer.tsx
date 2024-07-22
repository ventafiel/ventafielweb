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
import { FormControlLabel, Grid, Switch } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ProductosTypes } from '@/types/apps/Shopping/ProductosTypes'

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
  data?: ProductosTypes
}

type FormDataType = {
  producto: string
  productoSub: string
  avatar: string
  categoria: string
  iconCategoria: string
  stock: string
  sku: string
  precio: string
  qty: string
  status: string
}

// Vars

const EditDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const params = useParams()

  const initialData: FormDataType = {
    producto: data?.producto || '',
    productoSub: data?.productoSub || '',
    categoria: data?.categoria || '',
    avatar: data?.avatar || '',
    iconCategoria: data?.iconCategoria || '',
    stock: data?.stock || '',
    sku: data?.sku || '',
    precio: data?.precio || '',
    qty: data?.qty || '',
    status: data?.status || ''
  }

  // const handleSwitchChange = e => {
  //   setFormData({ ...formData, stock: e.target.checked })
  // }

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
      producto: '',
      productoSub: '',
      categoria: '',
      avatar: '',
      iconCategoria: '',
      stock: '',
      sku: '',
      precio: '',
      qty: '',
      status: ''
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
            label='Producto'
            fullWidth
            placeholder='Producto'
            value={formData.producto}
            onChange={e => setFormData({ ...formData, producto: e.target.value })}
          />
          <CustomTextField
            label='Subtitulo del Producto'
            fullWidth
            placeholder='Subtitulo del Producto'
            value={formData.productoSub}
            onChange={e => setFormData({ ...formData, productoSub: e.target.value })}
          />
          <Grid container spacing={8} alignItems='center'>
            <Grid item xs={8}>
              <CustomTextField
                label='Avatar'
                fullWidth
                placeholder='Avatar'
                value={formData.avatar}
                onChange={e => setFormData({ ...formData, avatar: e.target.value })}
              />
            </Grid>
            <Grid item xs={4} className='pt-12'>
              <Button color='primary' variant='tonal' component='label' role={undefined} tabIndex={-1} className='h-9'>
                Elegir
                <VisuallyHiddenInput type='file' />
              </Button>
            </Grid>
          </Grid>
          <CustomTextField
            select
            fullWidth
            id='category'
            value={formData.categoria}
            onChange={e => setFormData({ ...formData, categoria: e.target.value })}
            label='Categoria'
          >
            <MenuItem value='Electronic'>Electronic</MenuItem>
            <MenuItem value='HomeDecor'>Home Decor</MenuItem>
            <MenuItem value='Shoes'>Shoes</MenuItem>
            <MenuItem value='Accesories'>Accesories</MenuItem>
          </CustomTextField>

          <FormControlLabel control={<Switch defaultChecked />} label='Existencia' value={formData.stock} />

          <CustomTextField
            label='SKU'
            fullWidth
            placeholder={TraduccionPages(params).Compras.CategoriaDrawer.descripcionPlaceholder}
            value={formData.sku}
            onChange={e => setFormData({ ...formData, sku: e.target.value })}
          />
          <CustomTextField
            label='Precio'
            fullWidth
            placeholder='Precio'
            value={formData.precio}
            onChange={e => setFormData({ ...formData, precio: e.target.value })}
          />
          <CustomTextField
            label='Qty'
            fullWidth
            placeholder='Qty'
            value={formData.qty}
            onChange={e => setFormData({ ...formData, qty: e.target.value })}
          />

          <CustomTextField
            select
            fullWidth
            id='country'
            value={formData.status}
            onChange={e => setFormData({ ...formData, status: e.target.value })}
            label='Status'
          >
            <MenuItem value='Published'>Published</MenuItem>
            <MenuItem value='Scheduled'>Scheduled</MenuItem>
            <MenuItem value='Inactive'>Inactive</MenuItem>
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

export default EditDrawer
