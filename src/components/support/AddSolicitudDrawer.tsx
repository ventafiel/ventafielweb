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
import { Grid, TextField } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import { RequestType } from '@/types/apps/Request'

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
  data?: RequestType
}

// Vars

const AddCategoryDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const params = useParams()

  const initialData: RequestType = {
    Product: data?.Product || '',
    serviceType: data?.serviceType || '',
    modulo: data?.modulo || '',
    cantidad: data?.cantidad || 0,
    comentary: data?.comentary || '',
    imagenPath: data?.imagenPath || ''
  }

  // States
  const [formData, setFormData] = useState<RequestType>(initialData)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setFormData(initialData)
  }

  const handleReset = () => {
    setOpen(false)
    setFormData({
      Product: '',
      serviceType: '',
      modulo: '',
      cantidad: 0,
      comentary: '',
      imagenPath: ''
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
            select
            fullWidth
            id='Solicitud'
            value={formData.serviceType}
            onChange={e => setFormData({ ...formData, serviceType: e.target.value })}
            label='Tipo de Solicitud'
            inputProps={{ placeholder: 'Seleccione un tipo de servicio' }}
          >
            <MenuItem value='UK'>Soporte Web</MenuItem>
            <MenuItem value='USA'>APP</MenuItem>
            <MenuItem value='Australia'>Terminales</MenuItem>
            <MenuItem value='Germany'>Nuevo desarrollo</MenuItem>
          </CustomTextField>
          <CustomTextField
            select
            fullWidth
            id='Producto'
            value={formData.Product}
            onChange={e => setFormData({ ...formData, Product: e.target.value })}
            label='Producto'
            inputProps={{ placeholder: 'seleccionar' }}
          >
            <MenuItem value='Fidelizacion'>Fidelizacion</MenuItem>
            <MenuItem value='Tarjeta'>Tarjeta de regalo</MenuItem>
            <MenuItem value='Ofertas'>Ofertas</MenuItem>
            <MenuItem value='Compras'>Compras</MenuItem>
            <MenuItem value='Compras'>Sorteo</MenuItem>
            <MenuItem value='Compras'>Reservaciones</MenuItem>
            <MenuItem value='Compras'>Linea de Credito</MenuItem>
            <MenuItem value='Compras'>Comprobantes</MenuItem>
            <MenuItem value='Compras'>Tickets</MenuItem>
            <MenuItem value='Compras'>Mi Empresa</MenuItem>
            <MenuItem value='Compras'>Soporte</MenuItem>
          </CustomTextField>
          <CustomTextField
            select
            fullWidth
            id='Modulo'
            value={formData.modulo}
            onChange={e => setFormData({ ...formData, modulo: e.target.value })} //TODO Crear tipo modulo
            label='Modulo'
            inputProps={{ placeholder: 'seleccionar' }}
          >
            <MenuItem value='UK'>Cliente</MenuItem>
            <MenuItem value='USA'>Sorteo</MenuItem>
            <MenuItem value='Australia'>Reporte</MenuItem>
          </CustomTextField>
          <Grid container spacing={8} alignItems='center'>
            <Grid item xs={8}>
              <CustomTextField
                label='Adjuntar imagen'
                fullWidth
                placeholder='Ningun archivo elegido'
                value={formData.imagenPath}
                onChange={e => setFormData({ ...formData, imagenPath: e.target.value })}
              />
            </Grid>
            <Grid item xs={4} className='pt-12'>
              <Button
                color='primary'
                variant='tonal'
                component='label'
                role={undefined}
                tabIndex={-1}
                className='h-9 px-7'
              >
                Elegir
                <VisuallyHiddenInput type='file' />
              </Button>
            </Grid>
          </Grid>
          <CustomTextField
            label='Descripcion'
            rows={4}
            multiline
            fullWidth
            placeholder=''
            value={formData.comentary}
            onChange={e => setFormData({ ...formData, comentary: e.target.value })}
          />
          <div className='flex items-center gap-4'>
            <Button variant='tonal' color='error' type='reset' onClick={() => handleReset()}>
              Cancelar
            </Button>
            <Button variant='contained' type='submit'>
              Enviar
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default AddCategoryDrawer
