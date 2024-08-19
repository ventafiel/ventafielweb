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
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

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
  const params = useParams()

  const [productoOptions] = useState<any[]>([
    { id: 32, value: TraduccionPages(params).navigation.Fidelizacion },
    { id: 33, value: TraduccionPages(params).navigation.GiftCard },
    { id: 34, value: TraduccionPages(params).navigation.Sorteo },
    { id: 35, value: TraduccionPages(params).navigation.Ofertas },
    { id: 36, value: TraduccionPages(params).navigation.Compras },
    { id: 37, value: TraduccionPages(params).navigation.Reservaciones },
    { id: 38, value: TraduccionPages(params).navigation.Tickets },
    { id: 39, value: TraduccionPages(params).navigation.Referimientos },
    { id: 40, value: TraduccionPages(params).navigation.Linesacredito }
  ])

  const initialData: RequestType = {
    productCode: data?.productCode || 0,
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
      productCode: 0,
      serviceType: '',
      comentary: '',
      file: [],
      reference: ''
    })
  }

  //console.log(data?.productCode)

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
              label={TraduccionPages(params).Support.titulo}
              fullWidth
              placeholder=''
              value={formData.reference}
              onChange={e => setFormData({ ...formData, reference: e.target.value })}
            />
          </Grid>
          <Grid item xs={4}>
            <CustomTextField
              select
              disabled
              fullWidth
              id='Solicitud'
              value={formData.serviceType}
              onChange={e => setFormData({ ...formData, serviceType: e.target.value })}
              label={TraduccionPages(params).Support.tipoDeSolicitud}
            >
              <MenuItem value='Soporte Web'>{TraduccionPages(params).Support.soporteWeb}</MenuItem>
              <MenuItem value='APP'>{TraduccionPages(params).Support.APP}</MenuItem>
              <MenuItem value='Terminales'>{TraduccionPages(params).Support.terminales}</MenuItem>
              <MenuItem value='Nuevo Desarrollo'>{TraduccionPages(params).Support.nuevoDesarrollo}</MenuItem>
            </CustomTextField>
          </Grid>
          <Grid item xs={4}>
            <CustomTextField
              select
              disabled
              fullWidth
              id='Producto'
              value={formData.productCode}
              onChange={e => setFormData({ ...formData, productCode: Number(e.target.value) })}
              label={TraduccionPages(params).Support.producto}
              inputProps={{ placeholder: 'seleccionar' }}
            >
              {productoOptions.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.value}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
        </Grid>
        <CustomTextField
          disabled
          rows={10}
          multiline
          fullWidth
          label={TraduccionPages(params).Support.descripcion}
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
