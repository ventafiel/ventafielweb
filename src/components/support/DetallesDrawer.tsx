// React Imports
import { useState } from 'react'

// MUI Imports
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { Grid } from '@mui/material'

import type { RequestType } from '@/types/apps/Request'

/* const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1
}) */

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: RequestType
}

// Vars

const AddCategoryDrawer = ({ open, setOpen, titulo, data }: Props) => {
  const initialData: RequestType = {
    product: data?.product || '',
    serviceType: data?.serviceType || '',
    comentary: data?.comentary || '',
    file: data?.file || [],
    reference: data?.reference || ''
  }

  // States
  const [formData, setFormData] = useState<RequestType>(initialData)

  const handleReset = () => {
    setOpen(false)
    setFormData({
      product: '',
      serviceType: '',
      comentary: '',
      file: [],
      reference: ''
    })
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleReset}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 532, sm: 732 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{titulo}</Typography>
        <IconButton onClick={handleReset}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div className='flex flex-col gap-6 p-6'>
        <Grid container spacing={2}>
          <Grid item xs={4}>
            <CustomTextField
              disabled
              label='Título'
              fullWidth
              placeholder=''
              value={formData.reference}
              onChange={e => setFormData({ ...formData, reference: e.target.value })}
            />
          </Grid>
          <Grid item xs={4}>
            <CustomTextField
              disabled
              fullWidth
              id='Solicitud'
              value={formData.serviceType}
              onChange={e => setFormData({ ...formData, serviceType: e.target.value })}
              label={formData.serviceType}
            ></CustomTextField>
          </Grid>
          <Grid item xs={4}>
            <CustomTextField
              select
              disabled
              fullWidth
              id='Producto'
              value={formData.product}
              onChange={e => setFormData({ ...formData, product: e.target.value })}
              label='Producto'
              inputProps={{ placeholder: 'seleccionar' }}
            >
              <MenuItem value='Fidelizacion'>Fidelizacion</MenuItem>
              <MenuItem value='Giftcard'>Giftcard</MenuItem>
              <MenuItem value='Sorteo'>Sorteo</MenuItem>
              <MenuItem value='Ofertas'>Ofertas</MenuItem>
              <MenuItem value='Ecommerce'>Ecommerce</MenuItem>
              <MenuItem value='Reservaciones'>Reservaciones</MenuItem>
              <MenuItem value='Tickets'>Tickets</MenuItem>
              <MenuItem value='Referimientos'>Referimientos</MenuItem>
              <MenuItem value='Linea de Credito'>Linea de Credito</MenuItem>
            </CustomTextField>
          </Grid>
        </Grid>
        <CustomTextField
          disabled
          rows={10}
          multiline
          fullWidth
          label='Descripción'
          className='text-slate-900'
          placeholder=''
          value={formData.comentary}
          onChange={e => setFormData({ ...formData, comentary: e.target.value })}
        />
        <Grid container spacing={6} alignItems='center'>
          {/*<Grid item xs={10.2}>
            <CustomTextField
              disabled
              label='Adjuntar imagen'
              fullWidth
              placeholder='Ningun archivo elegido'
              value={formData.file}
              onChange={e => setFormData({ ...formData, file: e.target.value })}
            />
          </Grid> */}
          {/* <Grid item xs={1.8} className='pt-12'>
            <Button
              disabled
              color='primary'
              variant='tonal'
              component='label'
              role={undefined}
              tabIndex={-1}
              className='h-9'
            >
              Elegir
              <VisuallyHiddenInput type='file' />
            </Button>
          </Grid> */}
        </Grid>
      </div>
    </Drawer>
  )
}

export default AddCategoryDrawer
