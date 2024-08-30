'use client'

import { Alert, AlertTitle, Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material'
import DialogCloseButton from '../utils/DialogCloseButton'
import CustomTextField from '@/@core/components/mui/TextField'

import { useState } from 'react'
import type { CustomInputHorizontalDataW } from '@/@core/components/custom-inputs/types'
import { ActivarTarjeta } from '@/libs/MiEmpresaApi/MetodosdePago'

// type ActivationType = {
//   customerId: number
//   token: string
//   activationCode: string
// }

type PropCreate = {
  open: boolean
  onClose: () => void
  onActivate: (activationData: { customerId: number; token: string; activationCode: string }) => void
  paymentProfile?: CustomInputHorizontalDataW
  customerId: number
}

function DialogActivarTarjeta({ open, onClose, onActivate, paymentProfile, customerId }: PropCreate) {
  // const valor = JSON.parse(localStorage.getItem('Values')!)
  const [activationCode, setActivationCode] = useState('')
  const [loading, setLoading] = useState(false)

  // const [error, setError] = useState<string | null>(null)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const handleClose = () => {
    onClose()
  }

  const handleActivationCodeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setActivationCode(event.target.value)
  }

  const handleActivate = async () => {
    if (paymentProfile) {
      const token = paymentProfile.token

      setLoading(true)
      const result = await ActivarTarjeta({ customerId, token, activationCode })

      if (result.success) {
        setAlert({ severity: 'success', message: result.message })
        onActivate({ customerId, token, activationCode })
        handleClose()
      } else {
        setAlert({ severity: 'error', message: result.message })
      }

      setLoading(false)
    }
  }

  setTimeout(() => {
    setAlert(null)
  }, 10000)

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            <AlertTitle>Error</AlertTitle>
            {alert.message}
          </Alert>
        </div>
      )}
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
              <CustomTextField
                placeholder=''
                className='is-[175px]'
                value={activationCode}
                onChange={handleActivationCodeChange}
              />
            </Grid>
          </Grid>
          <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
            <Grid item>
              <Button size='large' variant='contained' color='inherit' onClick={handleClose}>
                Cancelar
              </Button>
            </Grid>
            <Grid item>
              <Button size='large' variant='contained' color='primary' onClick={handleActivate} disabled={loading}>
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
