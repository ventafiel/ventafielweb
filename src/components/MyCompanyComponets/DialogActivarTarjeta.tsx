'use client'

import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material'
import DialogCloseButton from '../utils/DialogCloseButton'
import CustomTextField from '@/@core/components/mui/TextField'

type PropCreate = {
  open: boolean
  onClose: () => void
}

function DialogActivarTarjeta({ open, onClose }: PropCreate) {
  const handleClose = () => {
    onClose()
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        open={open}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        PaperProps={{
          style: {
            width: '600px',
            maxWidth: '90vw'
          }
        }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          Activar Tarjeta
        </DialogTitle>
        <DialogCloseButton onClick={handleClose} disableRipple sx={{ position: 'absolute', top: '8px', right: '8px' }}>
          <i className='tabler-x' />
        </DialogCloseButton>
        <DialogContent>
          <Grid container justifyContent='center'>
            <Grid item xs={8} md={4} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography>Numero de Activacion</Typography>
              <CustomTextField placeholder='' className='is-[175px]' />
            </Grid>
          </Grid>
          <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
            <Grid item>
              <Button size='large' variant='contained' color='inherit' onClick={handleClose}>
                Cancelar
              </Button>
            </Grid>
            <Grid item>
              <Button size='large' variant='contained' color='primary'>
                Activar
              </Button>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogActivarTarjeta
