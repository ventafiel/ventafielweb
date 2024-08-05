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
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'

import { UpdateProductos } from '@/libs/ShoppingApi/ProductosRequest'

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
  data?: any
}

// Vars

const EditDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // console.log('ESto es la data: ', data)

  const [dataEdit, setData] = useState({
    id: 0,
    producto: '',
    productoSub: '',
    avatar: '',
    categoria: '',
    iconCategoria: '',
    stock: '',
    sku: '',
    precio: 0,
    qty: 0,
    status: '',
    code: ''
  })

  console.log(dataEdit)

  const initialData: ProductosTypes2 = {
    id: data?.id,
    empresaid: 0,
    producto: data?.nombre || '',
    productoSub: data?.descripcion || '',
    categoria: data?.categoryId || '',
    avatar: data?.imageUrl || '',
    iconCategoria: data?.iconCategoria || '',
    stock: data?.stock || '',
    sku: data?.sku || '',
    precio: data?.precio || 0,
    qty: data?.quantity || 0,
    status: data?.estadoId || '',
    code: data?.code || ''
  }

  // States
  const [value, setValue] = useState<ProductosTypes2>(initialData)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setData(initialData)
  }

  const handleReset = () => {
    setOpen(false)

    setData({
      id: 0,
      producto: '',
      productoSub: '',
      categoria: '',
      avatar: '',
      iconCategoria: '',
      stock: '',
      sku: '',
      precio: 0,
      qty: 0,
      status: '',
      code: ''
    })
  }

  const UpdateProducto = async (params: any) => {
    params.empresaid = valor.empresaId

    await UpdateProductos(params)

    location.reload()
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
            value={value.producto}
            onChange={e => setValue({ ...value, producto: e.target.value })}
          />
          <CustomTextField
            label='Subtitulo del Producto'
            fullWidth
            placeholder='Subtitulo del Producto'
            value={value?.productoSub}
            onChange={e => setValue({ ...value, productoSub: e.target.value })}
          />
          <Grid container spacing={8} alignItems='center'>
            <Grid item xs={8}>
              <CustomTextField
                label='Avatar'
                fullWidth
                placeholder='Avatar'
                value={value?.avatar}
                onChange={e => setValue({ ...value, avatar: e.target.value })}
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
            id='country'
            value={value?.categoria}
            onChange={e => setValue({ ...value, categoria: e.target.value })}
            label='Categoria'
          >
            <MenuItem value='59'>lapiz</MenuItem>
            <MenuItem value='57'>Utiles Escolares</MenuItem>
            <MenuItem value='65'>Celulares</MenuItem>
            <MenuItem value='1'>Accesories</MenuItem>
          </CustomTextField>

          <FormControlLabel control={<Switch defaultChecked disabled />} label='Existencia' />
          <CustomTextField
            label='Precio'
            fullWidth
            placeholder='Precio'
            value={value.precio || 0}
            onChange={e => setValue({ ...value, precio: Number(e.target.value) })}
          />
          <CustomTextField
            label='Qty'
            fullWidth
            placeholder='Qty'
            value={value.qty || 0}
            onChange={e => setValue({ ...value, qty: Number(e.target.value) })}
          />

          <CustomTextField
            label='SKU'
            fullWidth
            placeholder='SKU'
            value={value.sku}
            onChange={e => setValue({ ...value, sku: e.target.value })}
          />

          <CustomTextField
            select
            fullWidth
            id='country'
            value={value?.status}
            onChange={e => setValue({ ...value, status: e.target.value })}
            label='Status'
            inputProps={{ placeholder: 'Status' }}
            onClick={e => e.stopPropagation()}
          >
            <MenuItem value='2'>Published</MenuItem>
            <MenuItem value='3'>Scheduled</MenuItem>
            <MenuItem value='0'>Inactive</MenuItem>
          </CustomTextField>

          <div className='flex items-center gap-4'>
            <Button variant='contained' type='submit' onClick={() => UpdateProducto(value)}>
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
