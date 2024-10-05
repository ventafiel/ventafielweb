'use client'

// React Imports

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Box } from '@mui/material'
import DialogCloseButton from '@/components/utils/DialogCloseButton'
import TableDeliveryDisponible from './TableDeliveryDisponible'
import { UpdateDeliveryOrder } from '@/libs/ShoppingApi/OrdenesRequest'

// Type Definitions
type DialogConfirmationProps = {
  open: boolean
  setOpen: (open: boolean) => void
  title?: string
  description?: string
  confirmText?: string
  onConfirm?: () => void
  img?: string
  datosparams: any
}

const DialogDeliveryAsing = ({
  open,
  setOpen,
  title = 'Transacción Aprobada',
  description = '¡Éxito! Tu transacción ha sido aprobada.',
  confirmText = 'Aceptar',
  onConfirm,
  img,
  datosparams
}: DialogConfirmationProps) => {
  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm()
    }

    setOpen(false)
    window.location.reload()
    UpdateDeliveryOrder(datosparams, )
  }

  return (
    <Dialog open={open} onClose={handleConfirm} maxWidth='lg' fullWidth aria-labelledby='dialog-confirmation-title'>
      <Box textAlign='center' p={4} display='flex' flexDirection='column' alignItems='center' justifyContent='center'>
        {/* Close Button */}
        {/* <IconButton aria-label='close' onClick={handleConfirm} sx={{ position: 'absolute', right: 8, top: 8 }}>
          <CloseIcon />
        </IconButton> */}

        {/* Success Icon */}
        <br />

        {/* <Box
          sx={{
            borderRadius: '50%',
            padding: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 220,
            height: 220,
            mb: 3
          }}
        >
          <img src={img} alt='CardNet' />
        </Box> */}

        <DialogTitle id='dialog-confirmation-title' sx={{ p: 0 }}>
          <DialogCloseButton
            onClick={() => {
              setOpen(false)
              window.location.reload()
            }}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '10px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
          <Typography variant='h2'>{title}</Typography>
        </DialogTitle>
        <DialogContent sx={{ mt: 1, p: 0 }}>
            <TableDeliveryDisponible datosparams={datosparams}/>
          {/* <Typography variant='body1' color='textSecondary'>
            {description}
          </Typography> */}
        </DialogContent>

        {/* Confirm Button */}
        {/* <Button onClick={handleConfirm} variant='contained' sx={{ mt: 3, color: '#fff' }}>
          {confirmText}
        </Button> */}
      </Box>
    </Dialog>
  )
}

export default DialogDeliveryAsing
