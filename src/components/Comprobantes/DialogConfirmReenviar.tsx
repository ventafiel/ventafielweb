'use client'

import React from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'

import CustomAvatar from '@core/components/mui/Avatar'
import DialogCloseButton from '@components/utils/DialogCloseButton'

interface DialogConfirmReenviarProps {
  open: boolean
  loading: boolean
  ncf: string
  cliente?: string
  onClose: () => void
  onConfirm: () => void
}

const DialogConfirmReenviar: React.FC<DialogConfirmReenviarProps> = ({
  open,
  loading,
  ncf,
  cliente,
  onClose,
  onConfirm
}) => {
  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!loading) onClose()
      }}
      maxWidth='xs'
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          overflow: 'visible',
          borderRadius: 3
        }
      }}
    >
      <DialogCloseButton onClick={onClose} disabled={loading} disableRipple>
        <i className='tabler-x' />
      </DialogCloseButton>

      <DialogTitle className='flex flex-col items-center text-center pt-6 pb-2 px-6'>
        <CustomAvatar skin='light' color='primary' variant='rounded' size={48} className='rounded-xl mb-3'>
          <i className='tabler-send text-2xl' />
        </CustomAvatar>
        <Typography variant='h5' component='span' className='font-semibold'>
          Reenviar comprobante
        </Typography>
      </DialogTitle>

      <DialogContent className='text-center px-6 pb-4 pt-1'>
        <Typography variant='body2' color='text.secondary' className='mb-4'>
          ¿Estás seguro de que deseas reenviar este comprobante a la DGII?
        </Typography>

        <div className='flex flex-col gap-1 p-3 rounded-lg border border-[var(--mui-palette-divider)] bg-[var(--mui-palette-action-hover)] text-left'>
          <div className='flex items-center justify-between gap-2'>
            <Typography variant='caption' color='text.secondary'>
              e-NCF
            </Typography>
            <Typography variant='body2' className='font-semibold' color='primary.main'>
              {ncf || '-'}
            </Typography>
          </div>
          {cliente ? (
            <div className='flex items-center justify-between gap-2'>
              <Typography variant='caption' color='text.secondary'>
                Cliente
              </Typography>
              <Typography variant='body2' className='font-medium truncate max-w-[220px]' color='text.primary'>
                {cliente}
              </Typography>
            </div>
          ) : null}
        </div>
      </DialogContent>

      <DialogActions className='px-6 pt-2 pb-5 flex justify-center gap-3'>
        <Button onClick={onClose} variant='outlined' color='secondary' disabled={loading}>
          Cancelar
        </Button>
        <Button
          onClick={onConfirm}
          variant='contained'
          color='primary'
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color='inherit' /> : <i className='tabler-send text-[18px]' />}
        >
          {loading ? 'Reenviando...' : 'Sí, reenviar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogConfirmReenviar
