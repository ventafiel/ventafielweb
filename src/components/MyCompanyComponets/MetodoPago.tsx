'use client'

import { Button, Card, CardContent, CardHeader, Grid } from '@mui/material'

// import { Box, Typography } from '@mui/material'
import type { ChangeEvent } from 'react'
import { useEffect, useState } from 'react'
import InfoPagoDialog from './InfoPagoDialog'
import { ClientInfo, EliminarTarjeta, GetCustomer } from '@/libs/MiEmpresaApi/MetodosdePago'
import CustomInputHorizontal from '@/@core/components/custom-inputs/Horizontal2'
import type { CustomInputHorizontalDataW } from '@/@core/components/custom-inputs/types'
import DialogActivarTarjeta from './DialogActivarTarjeta'
import DialogEditarPayment from './DialogEditarPayment'
import IFrameCardNet from './IFrameCardNet'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

// type PaymentProfile = {
//   paymentProfileId: number
//   Expiration: string
//   Enabled: boolean
// }


const defaultPaymentProfile: CustomInputHorizontalDataW = {
  img: '',
  alt: '',
  title: '',
  content: '',
  isSelected: false,
  value: '',
  enabled: true,
  uniqueID: '',
  token: '',
  customerId: 0
}



function MetodoPago() {

  

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [open, setOpen] = useState<boolean>(false)
  const [openActivar, setOpenActivar] = useState<boolean>(false)
  const [openEditar, setOpenEditar] = useState<boolean>(false)

  const [data, setData] = useState<CustomInputHorizontalDataW[]>([] as any)
  const [dataRadio] = useState<CustomInputHorizontalDataW[]>([])

  // const [dataEdit, setDataEdit] = useState<PaymentProfile>()

  const initialSelected: string = dataRadio.find(item => item.isSelected)?.value || 'basic'

  // States
  const [selected, setSelected] = useState<string>(initialSelected)
  const [customerId, setCustomerId] = useState<number>(0)

  // const [uniqueId, setUniqueId] = useState<string | null>(null)

  const [openIFrame, setOpenIFrame] = useState<boolean>(true)

  const handleCloseFrame = () => {
    setOpenIFrame(false)
  }

  const handleChange = (prop: string | ChangeEvent<HTMLInputElement>) => {
    if (typeof prop === 'string') {
      setSelected(prop)
    } else {
      setSelected((prop.target as HTMLInputElement).value)
    }
  }

  const handleClose = () => {
    setOpen(false)
    setOpenActivar(false)
    setOpenEditar(false)
  }

  const fetchUniqueId = async () => {
    try {
      // Obtener nuevo uniqueID
      const result: any = await GetCustomer(customerId)

      console.log(result.response.uniqueID, 'Asdasdjkanhdjkashdjklas')

      return result.response.uniqueID

      if (result.errors && result.errors.length > 0) {
        console.error('Errors:', result.errors)

        return
      }

      // if (result.response && result.response.uniqueID) {
      // } else {
      //   console.error('uniqueID no encontrado en la respuesta:', result)
      // }
    } catch (error) {
      console.error('Error fetching uniqueID:', error)
    }
  }

  const handleCheckoutClick = async (values: string) => {
    console.log(values)
    const captureUrl = 'https://lab.cardnet.com.do/servicios/tokens/v1/Capture'

    // const UniqueId = paymentProfile.uniqueID
    window.PWCheckout.OpenIframeCustom(
      `${captureUrl}?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ&session_id=${values}`,
      values
    )
  }

  const handleClickOpen = async () => {
    const values: string = await fetchUniqueId()

    if (values != '') {

      await handleCheckoutClick(values)
    }

    // if (customerId) {

    // } else {
    //   //setOpen(true)
    // }
  }

  const handleClickOpenActivar = () => {
    setOpenActivar(true)
  }

  const handleClickOpenEditar = () => {
    setOpenEditar(true)
  }

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    ClientInfo(params)
      .then(result => {
        console.log('Resultado de ClientInfo:', result)

        if (result) {
          console.log('CardNetCustomerId:', result[0].cardnetCustomerId)
          setCustomerId(parseInt(result[0].cardnetCustomerId, 10))
        } else {
          console.error('CardNetCustomerId no encontrado en la respuesta:', result)
        }
      })
      .catch(error => {
        console.error('Error fetching client info:', error)
      })
  }, [])

  useEffect(() => {
    if (customerId === 0) return

    // const params = {
    //   cardnetClienteID: customerId
    // }

    GetCustomer(customerId)
      .then(result => {
        if (Array.isArray(result.response.paymentProfiles)) {
          // console.log('API result:', result.response.paymentProfiles)
          // console.log('API result2:', result.response)

          // console.log('API result3:', result.response.uniqueID)
          // console.log('API result3:', result.response.customerId)

          // Transformar el resultado al formato esperado
          const updatedData: CustomInputHorizontalDataW[] = result.response.paymentProfiles.map((profile: any) => ({
            img: 'https://logowik.com/content/uploads/images/visa-new-20215093.jpg',
            alt: 'Visa Logo',
            title: `XXXX-XXXX-XXXX-${profile.last4 || 'No ID'}`,
            content: profile.expiration.substring(4, 6) + '/' + profile.expiration.substring(0, 4) || 'No ID',
            isSelected: false,
            value: String(profile.paymentProfileId),
            enabled: profile.enabled,
            uniqueID: profile.uniqueID || 'NO ID',
            token: profile.token || '',
            customerId: Number(profile.customerId)
          }))

          setData(updatedData)

          // Actualizar selección
          if (updatedData.length > 0) {
            updatedData[0].isSelected = true
            setSelected(updatedData[0].value)
          }
        }
      })
      .catch(error => {
        console.error('Error fetching client info:', error)
      })
  }, [customerId])

  // console.log('DATAAAAAAAAAAA', data)

  const selectedProfile = data.find(profile => profile.value === selected)

  const handleActivate = (activationData: { customerId: number; token: string; activationCode: string }) => {
    console.log('Datos de activación recibidos:', activationData)
  }

  const handleDelete = async () => {
    if (!selectedProfile || customerId === 0) return

    // Imprimir el ID de perfil de pago y customerId en la consola
    console.log('Eliminando tarjeta con ID:', selectedProfile.value)
    console.log('Customer ID:', customerId)

    try {
      // Llamada a la API para eliminar la tarjeta
      const response = await EliminarTarjeta({
        customerId: customerId,
        paymentProfileId: selectedProfile.value
      })

      console.log('EliminarTarjeta response:', response)

      if (response.success) {
        // Actualizar el estado para eliminar la tarjeta del listado
        setData(prevData => prevData.filter(profile => profile.value !== selectedProfile.value))

        // Resetea la selección si es necesario
        setSelected('basic')
      } else {
        console.error('Error eliminando la tarjeta:', response.message)
      }
    } catch (error) {
      console.error('Error en la eliminación de tarjeta:', error)
    }
  }

  const tienePaymentProfiles = data.length > 0

  return (
    <Card className='step-4'>
      <InfoPagoDialog
        open={open}
        onClose={handleClose}
        customerId={customerId.toString()}
        paymentProfile={selectedProfile || defaultPaymentProfile}
      />
      <DialogActivarTarjeta
        open={openActivar}
        onClose={handleClose}
        onActivate={handleActivate}
        paymentProfile={selectedProfile}
        customerId={customerId}
      />
      <DialogEditarPayment open={openEditar} onClose={handleClose} paymentProfile={selectedProfile} />
      <CardHeader title={TraduccionPages(useParams())?.MetdoPago.MetodosPago} style={{ marginTop: '10px' }} />
      <CardContent style={{ marginTop: '40px', width: '100%', height: '554px' }}>
        <Grid container spacing={{ xs: 2, md: 8 }} style={{ height: '100%' }}>
          {/* Lado izquierdo: Ocupa más espacio */}
          <Grid
            item
            xs={12}
            sm={8}
            style={{ display: 'flex', flexDirection: 'column', padding: '16px' }}

          // className='border-r'
          >
            <Grid container spacing={4}>
              {data.map((item, index) => (
                <CustomInputHorizontal
                  type='radio'
                  key={index}
                  data={item}
                  selected={selected}
                  name='custom-radios-basic'
                  handleChange={handleChange}
                  gridProps={{ sm: 8, xs: 12 }}
                />
              ))}
            </Grid>

            {tienePaymentProfiles && (
              <Grid
                item
                xs={8}
                sm={1}
                marginTop={'5px'}
                style={{ display: 'flex', flexDirection: 'row', padding: '2px' }}
              >
                <div className='flex gap-4 '>
                  <div className='flex gap-3 '>
                    <Button variant='text' color='secondary' onClick={() => handleClickOpenEditar()}>
                      Editar
                    </Button>
                  </div>
                  <div className='flex gap-4 border-l'>
                    <Button variant='text' color='secondary' style={{ marginLeft: '10px' }} onClick={handleDelete}>
                      Eliminar
                    </Button>
                  </div>
                  <div className='flex gap-4 border-l'>
                    <Button variant='text' color='secondary' onClick={() => handleClickOpenActivar()}>
                      Activar
                    </Button>
                  </div>
                </div>
              </Grid>
            )}
            <br />
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Button variant='tonal' size='medium' onClick={() => handleClickOpen()}>
                {TraduccionPages(useParams())?.MetdoPago.CrearMetodoPago}
              </Button>
            </div>
            {/* Aquí puedes agregar contenido adicional para el lado izquierdo */}
          </Grid>

          {/* Lado derecho: Más pequeño*/}
          {/* <Grid
            item
            xs={12}
            sm={4}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px' }}
            > */}
          {/* Caja del Precio */}
          {/* <Box className='border-radius-md' style={{ width: '100%' }}>
              <Grid
                container
                item
                display='flex'
                flexDirection='column'
                alignItems='center'
                style={{
                  borderRadius: '20px',
                  width: '100%',
                  height: 'auto',
                  backgroundColor: '#2F2B3D0F',
                  padding: '16px'
                }}
              >
                <Grid item xs={12} textAlign='center'>
                  <Typography>A simple start for everyone</Typography>
                </Grid>
                <br />
                <Grid item xs={12} display='flex' flexDirection='column' alignItems='center'>
                  <div style={{ position: 'relative' }}>
                    <h1 style={{ margin: 0, fontSize: '3rem' }}>
                      $59.99
                      <span style={{ fontSize: '0.59em', position: 'absolute', bottom: '0', left: '6em' }}>/month</span>
                    </h1>
                  </div>
                </Grid>
                <br />
                <Grid item xs={12} display='flex' justifyContent='center'>
                  <Button variant='tonal' size='medium'>
                    Cambiar plan
                  </Button>
                </Grid>
              </Grid>
            </Box> */}
          {/* <h2 style={{ margin: 0, fontSize: '1rem' }}>Renta Mensual por Usuarios</h2> */}

          {/* Información Detallada de los Precios
            <Box style={{ width: '100%', marginTop: '16px' }}>
              <Grid container spacing={2}>
                <Grid item xs={6} style={{ marginTop: '5px' }}>
                  Usuarios
                </Grid>
                <Grid item xs={6} style={{ textAlign: 'right', marginTop: '5px' }}>
                  $85.99
                </Grid>
                <Grid item xs={6} style={{ borderBottom: '1px solid #2F2B3D1F', marginTop: '5px' }}>
                  Impuestos
                </Grid>
                <Grid item xs={6} style={{ textAlign: 'right', borderBottom: '1px solid #2F2B3D1F', marginTop: '5px' }}>
                  $4.99
                </Grid>

                <Grid item xs={6} style={{ marginTop: '15px' }}>
                  Total
                </Grid>
                <Grid item xs={6} style={{ textAlign: 'right', marginTop: '15px' }}>
                  $90.98
                </Grid>
              </Grid>
              <Grid style={{ marginTop: '16px' }}>
                <Button fullWidth variant='contained'>
                  Proceder con el Pago <i className='tabler-arrow-narrow-right' />
                </Button>
              </Grid>
              <Grid style={{ marginTop: '20px' }}>
                <Typography gridAutoRows={3}>
                  By continuing, you accept to our Terms of Services and Privacy Policy. Please note that payments are
                  non-refundable.
                </Typography>
              </Grid>
            </Box>
          </Grid>  */}
        </Grid>
      </CardContent>

      <IFrameCardNet openIFrame={openIFrame} onClose={handleCloseFrame} />
    </Card>
  )
}

export default MetodoPago
