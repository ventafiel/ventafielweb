'use client'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'

import { Grid, IconButton } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  data?: CustomerType
}

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate /* data */ }: PropCreate) => {
  console.log('Entre Generar Link')
  const handleCloseUpdate = async () => {
    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        sx={{
          '& .MuiDialog-paper': {
            overflow: 'visible',
            width: '50%', // Cambia este valor para ajustar el ancho
            maxWidth: 'none', // Evita que el ancho esté limitado
            maxHeight: 'none'
          }
        }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Generar Link de Venta
          </Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '5px', right: '5px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent>
            <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Nombre</Typography>
                <CustomTextField name='celular' value='' fullWidth />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Correo Electrónico</Typography>
                <CustomTextField name='telefono' value='' fullWidth />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={4}>
                <Typography>Telefono</Typography>
                <CustomTextField name='oficina' value='' fullWidth />
              </Grid>
              <Grid item xs={11.2}>
                <Typography>Link de Venta</Typography>
                <CustomTextField name='nombre' value='' fullWidth />
              </Grid>
              <Grid item xs={0.8}>
                <IconButton className='mt-5'>
                  <i className='tabler-copy text-[28px]'></i>
                </IconButton>
              </Grid>
            </Grid>

            <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
              <Grid item container className='flex justify-between mt-6'>
                <div>
                  <Button onClick={handleClose} variant='tonal' color='secondary'>
                    Cancelar
                  </Button>
                </div>
                <div>
                  <Button variant='contained' onClick={handleCloseUpdate} className='is-full sm:is-auto'>
                    <i className='tabler-brand-whatsapp text-[24px]' />
                    Enviar por Whatsapp
                  </Button>
                  <Button variant='contained' onClick={handleCloseUpdate} className='is-full sm:is-auto ml-2'>
                    <i className='tabler-mail text-[24px]' />
                    Enviar por Correo
                  </Button>
                </div>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearOportunidad
