'use client'

import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material'
import DialogCloseButton from '../utils/DialogCloseButton'
import CustomTextField from '@/@core/components/mui/TextField'
import { useEffect, useState } from 'react'
import IFrameCardNet from './IFrameCardNet'
import { CreateCustomer, GetCustomer } from '@/libs/MiEmpresaApi/MetodosdePago'
import type { CustomInputHorizontalDataW } from '@/@core/components/custom-inputs/types'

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
  paymentProfile: CustomInputHorizontalDataW
  customerId:string
}

function InfoPagoDialog({ open, onClose, data, customerId }: PropCreate) {
function InfoPagoDialog({ open, onClose, data, customerId }: PropCreate) {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [uniqueId, setUniqueId] = useState<string | null>(null)

  // const [uniqueId] = useState<string>(paymentProfile?.content || '')

  const fetchUniqueId = async () => {
    try {
      // Obtener nuevo uniqueID
      const result = await GetCustomer({ cardnetClienteID: customerId })

      console.log(result, "Asdasdjkanhdjkashdjklas")

      if (result.errors && result.errors.length > 0) {
        console.error('Errors:', result.errors)

        return
      }

      if (result.response && result.response.uniqueID) {
        setUniqueId(result.response.uniqueID)
      } else {
        console.error('uniqueID no encontrado en la respuesta:', result)
      }
    } catch (error) {
      console.error('Error fetching uniqueID:', error)
    }
  }

  useEffect(() => {
    if (open) {
      fetchUniqueId()
    }
  }, [open])

  const handleClose = () => {
    setOpenIFrame(false)
    onClose()
  }

  const [openIFrame, setOpenIFrame] = useState<boolean>(true)

  const handleCheckoutClick = async () => {
    const captureUrl = 'https://lab.cardnet.com.do/servicios/tokens/v1/Capture'

    // const UniqueId = paymentProfile.uniqueID

    window.PWCheckout.OpenIframeCustom(
      `${captureUrl}?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ&session_id=${uniqueId}`,
      uniqueId
    )

    console.log(
      'Opening iframe with URL:',
      `${captureUrl}?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ&session_id=${uniqueId}`
    )

  }



  const handleClickOpenIFrame = () => {
    setOpenIFrame(true)
    handleCheckoutClick()
  }

  const [value, setValue] = useState<CustomerType>({
    firstName: data?.firstName || '',
    lastName: data?.lastName || '',
    email: data?.email || '',
    phoneNumber: data?.phoneNumber || '',
    enabled: data?.enabled || true,
    CommerceCustomerId: valor.empresaId,
    usuarioid: valor.usuarioId
  })

  const GuardarCliente = async (params: CustomerType) => {
    params.CommerceCustomerId = valor.empresaId
    params.firstName = value.firstName
    params.lastName = value.lastName
    params.email = value.email
    params.phoneNumber = value.phoneNumber
    params.enabled = value.enabled

    // console.log('Datos a insertar', params)

    handleClickOpenIFrame()

    //await CreateCustomer(params)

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
