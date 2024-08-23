'use client'

import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material'
import DialogCloseButton from '../utils/DialogCloseButton'
import CustomTextField from '@/@core/components/mui/TextField'
import { useState } from 'react'
import IFrameCardNet from './IFrameCardNet'
import { CreateCustomer } from '@/libs/MiEmpresaApi/MetodosdePago'
import type { CustomInputHorizontalData } from '@/@core/components/custom-inputs/types'

type CustomerType = {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  enabled: boolean
  CommerceCustomerId: number
  usuarioid: number
}

type PropCreate = {
  open: boolean
  onClose: () => void
  data?: CustomerType
  paymentProfile: CustomInputHorizontalData
}

function InfoPagoDialog({ open, onClose, data, paymentProfile }: PropCreate) {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const [uniqueId] = useState<string>(paymentProfile?.content || '')

  const handleClose = () => {
    setOpenIFrame(false)
    onClose()
  }

  const [openIFrame, setOpenIFrame] = useState<boolean>(true)

  const handleCheckoutClick = async () => {
    const captureUrl = 'https://lab.cardnet.com.do/servicios/tokens/v1/Capture'
    const UniqueId = paymentProfile.uniqueID

    console.log('ceeeeeeeeeeeeeeeeeeeeeee', paymentProfile.uniqueID)

    if (typeof window !== 'undefined' && window.PWCheckout) {
      console.log(
        'Opening iframe with URL:',
        `${captureUrl}?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ&session_id=${UniqueId}`
      )
      window.PWCheckout.OpenIframeCustom(
        `${captureUrl}?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ&session_id=${UniqueId}`,
        UniqueId
      )
    }
  }

  const handleClickOpenIFrame = () => {
    setOpenIFrame(true)
    handleCheckoutClick()
  }

  const initialgeneraldata: CustomerType = {
    firstName: data?.firstName || '',
    lastName: data?.lastName || '',
    email: data?.email || '',
    phoneNumber: data?.phoneNumber || '',
    enabled: data?.enabled || true,
    CommerceCustomerId: valor.empresaId,
    usuarioid: valor.usuarioId
  }

  const [value, setValue] = useState<CustomerType>(initialgeneraldata)

  const GuardarCliente = async (params: CustomerType) => {
    params.CommerceCustomerId = valor.empresaId
    params.firstName = value.firstName
    params.lastName = value.lastName
    params.email = value.email
    params.phoneNumber = value.phoneNumber
    params.enabled = value.enabled

    console.log('Datos a insertar', params)

    handleClickOpenIFrame()

    await CreateCustomer(params)

    //handleClose()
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
          Informacion de Pago
        </DialogTitle>
        <DialogCloseButton onClick={handleClose} disableRipple sx={{ position: 'absolute', top: '8px', right: '8px' }}>
          <i className='tabler-x' />
        </DialogCloseButton>
        <DialogContent>
          <Grid container spacing={2} justifyContent='center'>
            <Grid item xs={12} md={6} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography>Nombre</Typography>
              <CustomTextField
                placeholder=''
                className='is-[300px]'
                value={data?.firstName}
                onChange={e => setValue({ ...value, firstName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography>Apellido</Typography>
              <CustomTextField
                placeholder=''
                className='is-[300px]'
                value={data?.lastName}
                onChange={e => setValue({ ...value, lastName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography>Correo Electronico</Typography>
              <CustomTextField
                placeholder=''
                className='is-[300px]'
                value={data?.email}
                onChange={e => setValue({ ...value, email: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography>Telefono</Typography>
              <CustomTextField
                placeholder=''
                className='is-[300px]'
                value={data?.phoneNumber}
                onChange={e => setValue({ ...value, phoneNumber: e.target.value })}
                required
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
              <Button size='large' variant='contained' color='primary' onClick={() => GuardarCliente(value)}>
                Guardar
              </Button>
            </Grid>
          </Grid>
        </DialogContent>
        <IFrameCardNet openIFrame={openIFrame} onClose={handleClose} />
      </Dialog>
    </>
  )
}

export default InfoPagoDialog
