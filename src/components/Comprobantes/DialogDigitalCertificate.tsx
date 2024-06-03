import React from 'react'
import {
  Typography,
  Grid,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  TextField,
  Box
} from '@mui/material'
import classNames from 'classnames'

type Prop = {
  open: boolean
  onClose: () => void
}

const DialogDigitalCertificate = ({ open, onClose }: Prop) => {
  const handleClose = () => {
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
          <Typography variant='h4' component='span'>
            Certificado Digital
          </Typography>
        </DialogTitle>

        <DialogContent>
          <CardContent className='flex justify-between flex-col items-center gap-6'>
            <Box
              sx={{
                border: '1px dashed grey',
                borderRadius: '8px',
                padding: '16px',
                width: '500px',
                height: '300px',
                textAlign: 'center'
              }}
            >
              <br />
              <br />
              <br />
              <i className={classNames('tabler-upload')}></i>
              <Typography variant='body1' gutterBottom>
                Subir Certificado Digital
              </Typography>
              <br />
              <br />
              <br />
              <Button variant='outlined' component='label'>
                Browse Image
                <input type='file' hidden />
              </Button>
            </Box>

            <Box mt={2} width='80%'>
              <TextField fullWidth label='Contraseña' variant='outlined' type='password' defaultValue='1234567890' />
            </Box>

            <Grid container spacing={2} mt={2}>
              <Grid item xs={12} sm={4}>
                <Button fullWidth variant='contained' color='primary' onClick={handleClose}>
                  Guardar
                </Button>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Button fullWidth variant='contained' color='primary' onClick={handleClose}>
                  Validar
                </Button>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Button fullWidth variant='contained' color='secondary' onClick={handleClose}>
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

export default DialogDigitalCertificate
