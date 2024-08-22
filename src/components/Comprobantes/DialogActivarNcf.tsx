import Typography from '@mui/material/Typography'

import { Grid } from '@mui/material'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import { ActivarComprobanteElectronico } from '@/libs/ComprobantesApi/ComprobantesRequest'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import DialogCloseButton from '@components/utils/DialogCloseButton'

type Prop = {
  open: boolean
  onClose: () => void
}

const DialogActivarNcf = ({ open, onClose }: Prop) => {
  const { rnc } = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    onClose()
  }

  const handleActivar = async () => {
    await ActivarComprobanteElectronico(rnc)
    onClose()
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            NCF Electronico
          </Typography>
          <Typography>¿Está seguro que desea activar la generación de comprobante?</Typography>

          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={8}>
              <Grid item xs={12} sm={8} md={6} lg={8}>
                <Button onClick={handleActivar} variant='tonal'>
                  Activar NFC Electronico
                </Button>
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Cancelar
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogActivarNcf
