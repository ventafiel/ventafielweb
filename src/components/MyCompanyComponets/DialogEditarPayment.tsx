'use client'

import { Button, Dialog, DialogContent, DialogTitle, FormControlLabel, Grid, Switch, Typography } from '@mui/material'
import DialogCloseButton from '../utils/DialogCloseButton'
import CustomTextField from '@/@core/components/mui/TextField'
import type { CustomInputHorizontalDataW } from '@/@core/components/custom-inputs/types'
import { useEffect, useRef, useState } from 'react'

// import { useState } from 'react'
// import { CreateCustomer } from '@/libs/MiEmpresaApi/MetodosdePago'

const dateRegex = /^(0[1-9]|1[0-2])\/\d{4}$/

type PropCreate = {
  open: boolean
  onClose: () => void
  paymentProfile?: CustomInputHorizontalDataW
}

function DialogEditarPayment({ open, onClose, paymentProfile }: PropCreate) {
  // const valor = JSON.parse(localStorage.getItem('Values')!)

  const [expirationDate, setExpirationDate] = useState<string>(String(paymentProfile?.content || ''))
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [enabled, setEnabled] = useState<boolean>(paymentProfile?.enabled || true)

  useEffect(() => {
    if (paymentProfile) {
      setExpirationDate(String(paymentProfile.content || ''))
    }
  }, [paymentProfile])

  const handleClose = () => {
    onClose()
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    let newValue = value

    // Formatear la fecha si tiene 2 dígitos y añadir una barra `/`
    if (newValue.length === 2 && !newValue.includes('/')) {
      newValue = `${newValue}/`
      setExpirationDate(newValue)
    } else {
      setExpirationDate(newValue)
    }

    // Colocar el cursor después de la barra `/` si existe
    if (inputRef.current) {
      const cursorPos = newValue.length > 2 ? newValue.length : newValue.length

      inputRef.current.setSelectionRange(cursorPos, cursorPos)
    }
  }

  const handleSave = () => {
    if (!dateRegex.test(expirationDate)) {
      setError('Fecha inválida. Use el formato MM/YYYY.')

      return
    }

    setError(null)
    console.log('Fecha de expiración guardada:', expirationDate)
    handleClose()
  }

  const handleSwitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEnabled(e.target.checked)
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        open={open}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        PaperProps={{
          style: {
            width: '800px',
            maxWidth: '90vw'
          }
        }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          Editar Tarjeta
        </DialogTitle>
        <DialogCloseButton onClick={handleClose} disableRipple sx={{ position: 'absolute', top: '8px', right: '8px' }}>
          <i className='tabler-x' />
        </DialogCloseButton>
        <DialogContent>
          <Grid container spacing={2} justifyContent='center'>
            <Grid item xs={12} md={6} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography>Fecha de Expiracion</Typography>
              <CustomTextField
                placeholder='MM/YYYY'
                className='is-[300px]'
                required
                value={expirationDate}
                onChange={handleChange} // Usa la nueva función de manejo
                inputProps={{ maxLength: 7 }} // Limita la longitud del input a MM/YYYY
                error={!!error}
                helperText={error || ''}
                inputRef={inputRef} // Agrega la referencia al campo de texto
              />
            </Grid>
            <Grid item xs={12} md={6} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <FormControlLabel
                control={<Switch checked={enabled} onChange={handleSwitchChange} />}
                label='Enabled'
                style={{ marginTop: '15px' }}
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
              <Button size='large' variant='contained' color='primary' onClick={handleSave}>
                Guardar
              </Button>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogEditarPayment
