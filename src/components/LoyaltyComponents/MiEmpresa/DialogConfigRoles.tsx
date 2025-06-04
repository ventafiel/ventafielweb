import DialogCloseButton from '@/components/utils/DialogCloseButton'
import { CardContent, Dialog, DialogTitle, Typography } from '@mui/material'
import React from 'react'

type props = {
  open: boolean
  handleClose: () => void
}

const DialogConfigRoles = ({ open, handleClose }: props) => {

  return (
    <>
      <Dialog onClose={handleClose} open={open} maxWidth='lg' fullWidth sx={{ overflowX: 'hidden' }} >
        <DialogTitle align='center'>
          <Typography variant='h3' component='span'>
            Agregar nuevo rol
          </Typography>
          <DialogCloseButton>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogTitle align='center'>
          <Typography variant='h6' component='span' sx={{ color: 'gray' }}>
            Establecer permisos del rol
          </Typography>
        </DialogTitle>
        <CardContent sx={{ overflowX: 'hidden' }}>
        </CardContent>
      </Dialog>
    </>
  )
}

export default DialogConfigRoles
