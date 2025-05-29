import { Box, Button, Card, CardContent, CardHeader, Grid, Typography } from '@mui/material'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import { useEffect, useState } from 'react'
import { GetCustomer, GetClientInfo, ProceedPurchaseToken } from '@/libs/MiEmpresaApi/MetodosdePago'
import CustomInputHorizontalPay from '@/components/MyCompanyComponets/EstadoCuenta/CustomInputHorizontalPay'
import { useShallow } from 'zustand/react/shallow'
import { useFacturasSelecionadasStore } from '@/data/FacturaStore'
import DialogConfirmation from '@/components/DialogConfirmation'
import LoadingButton from '@mui/lab/LoadingButton'

type props = {
  visible: any
  SalirdaPay: any
}

interface dialogtype {
  trasaccion?: string
  laststep?: string
  icono?: string
}

function PaymentCardNet({ visible, SalirdaPay }: props) {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [cardsNet, setCardtsNet] = useState([])
  const [noCardsAvailable, setNoCardsAvailable] = useState(false)
  const [loading, setloading] = useState(false)
  const [selectedCard, setSelectedCard] = useState('')
  const facturas = useFacturasSelecionadasStore(useShallow(state => state.facturas))

  const totalImportRemain = facturas.reduce((acc, current) => acc + current?.importRemain, 0)

  const params = {
    empresaid: valor.empresaId,
  }

  const paramsPayCardNetInit = {
    TrxToken: selectedCard,
    Order: '001',
    Amount: totalImportRemain,
    Currency: 'DOP',
    Tip: 0,
    Descripcion: '',
    CustomerIP: 'string',
    DataDo: {
      Invoice: '',
      Tax: 0
    },
    empresaid: valor.empresaId
  }

  const [ParametrosClientes, setParametrosClientes] = useState({ ...params })
  const [paramsPayCardNet, setParamsPayCardNet] = useState({ ...paramsPayCardNetInit })

  const [estatusTranssaccion, setestatusTranssaccion] = useState<dialogtype>({
    trasaccion: '',
    laststep: '',
    icono: ''
  })

  // const [estatusTranssaccion, setestatusTranssaccion] = useState<dialogtype[]>(transsacionArray)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
  const descripcionFacturas = facturas.map(factura => factura.invoiceNumber).join(', ')

  setParamsPayCardNet(prevState => ({
    ...prevState,
    Descripcion: descripcionFacturas
  }))
  

  GetClientInfo(ParametrosClientes).then(clientResult => {
    setloading(true)
    GetCustomer(clientResult[0].cardnetCustomerId)
    
      .then(result => {
        if (result.response.paymentProfiles.length > 0) {
          console.log(result)
          setCardtsNet(result.response.paymentProfiles)
          setNoCardsAvailable(false)
            setloading(false)
        } else {
          setNoCardsAvailable(true)
          
        }
      })
      .catch(error => {
        setloading(false)
        setNoCardsAvailable(true)
        console.error('Error fetching client info:', error)
        setCardtsNet([])
      })
  })
}, [ParametrosClientes])

  useEffect(() => {
    GetClientInfo(params).then(result => {
      setParametrosClientes(prevState => ({
        ...prevState,
        usuarioid: result.usuarioid
      }))

      console.log(result)
      GetCustomer(result.cardnetCustomerId)
      .then(result => {
        if (result.response.paymentProfiles.length > 0) {
          console.log(result)
          setCardtsNet(result.response.paymentProfiles)
          setNoCardsAvailable(false)
        } else {
          setNoCardsAvailable(true)
        }
      })
      .catch(error => {
        setloading(false)

        setNoCardsAvailable(true)
        console.error('Error fetching client info:', error)
        setCardtsNet([])
      })

    })
  }, [])

  useEffect(() => {
    setParamsPayCardNet(prevState => ({
      ...prevState,
      TrxToken: selectedCard
    }))
  }, [selectedCard])

  useEffect(() => {
    if (facturas.length > 0) {
      setParamsPayCardNet(prevState => ({
        ...prevState,
        DataDo: {
          ...prevState.DataDo,
          Invoice: facturas[0].invoiceNumber
        }
      }))
    } else {
      setAlert({ message: 'No hay facturas seleccionadas', severity: 'warning' })
    }
  }, [facturas])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const handleChange = (event: any) => {
    setSelectedCard(event.target.value)
  }

  const handlerOnclick = () => {
    if (!selectedCard) {
      setAlert({ message: 'Por favor, selecciona un método de pago antes de continuar.', severity: 'error' })

      return
    }

    if (facturas.length == 0) {
      setAlert({ message: 'No hay facturas seleccionadas', severity: 'warning' })

      return
    }

    setloading(true)
    ProceedPurchaseToken(paramsPayCardNet)
      .then(respuesta => {
        // setAlert({ message: 'Por favor, selecciona un método de pago antes de continuar.', severity: 'error' })
        console.log(respuesta.errors)
        console.log(respuesta)

        if (respuesta.response.purchaseId != null) {
          setestatusTranssaccion(prevState => ({
            ...prevState,
            trasaccion: respuesta.response.transaction.status,
            laststep:
              respuesta.response.transaction.steps[Number(respuesta.response.transaction.steps.length) - 1].status,
            icono: '/images/Check.png'
          }))
        } else {
          setestatusTranssaccion(prevState => ({
            ...prevState,
            trasaccion: respuesta.errors[0].errorCode,
            laststep: respuesta.errors[0].message,

            icono: '/images/Avatar.png'
          }))
        }
      })
      .finally(() => {
        setDialogOpen(true)

        setloading(false)
      })
  }

  useEffect(() => {
    console.log(estatusTranssaccion)
  }, [estatusTranssaccion])

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  return visible ? (
    <>
      <DialogConfirmation
        open={dialogOpen}
        setOpen={setDialogOpen}
        title={estatusTranssaccion?.trasaccion}
        description={estatusTranssaccion?.laststep}
        img={estatusTranssaccion?.icono}
      />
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
            {alert.message}
          </Alert>
        </div>
      )}
      <Card>
        <CardHeader title='Tus Métodos de Pago' style={{ marginTop: '10px' }} />
        <CardContent style={{ marginTop: '40px', width: '100%', height: '554px' }}>
          <Grid container spacing={{ xs: 2, md: 2 }} style={{ height: '100%' }}>
            <Grid
              item
              xs={12}
              sm={8}
              style={{ display: 'flex', flexDirection: 'column', padding: '16px' }}
              className='border-r'
            >
              {cardsNet.length === 0 && !noCardsAvailable && estatusTranssaccion?.trasaccion === '' ? (
                <Typography variant='body1' color='textSecondary' align='center'>
                  <CircularProgress />
                </Typography>
              ) : noCardsAvailable && estatusTranssaccion?.trasaccion === '' ? (
                <Box display='flex' justifyContent='center' alignItems='center' height='100%'>
                  No tienes métodos de pago disponibles. Por favor, añade uno. Dirigete Mi Empresa/Generales/Metodos de
                  Pagos
                </Box>
              ) : (
                cardsNet.map((card, index) => (
                  <CustomInputHorizontalPay
                    key={index}
                    data={card}
                    selected={selectedCard}
                    handleChange={handleChange}
                    gridProps={{ sm: 8, xs: 12 }}
                  />
                ))
              )}
            </Grid>

            <Grid
              item
              xs={12}
              sm={4}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px' }}
            >
              <h2 style={{ margin: 0, fontSize: '1rem' }}>Renta Mensual por Usuarios</h2>
              <Box style={{ width: '100%', marginTop: '16px' }}>
                <Grid container spacing={2}>
                  {facturas.map(card => (
                    <>
                      <Grid item xs={6} style={{ marginTop: '5px' }} key={card.invoiceNumber}>
                        Numero de Factura {card.invoiceNumber}
                      </Grid>
                      <Grid item xs={6} style={{ textAlign: 'right', marginTop: '5px' }}>
                        {card.importRemain}
                      </Grid>
                    </>
                  ))}
                  <Grid item xs={6} style={{ marginTop: '15px' }}>
                    Total
                  </Grid>
                  <Grid item xs={6} style={{ textAlign: 'right', marginTop: '15px' }}>
                    {totalImportRemain}
                  </Grid>
                </Grid>
                <Grid style={{ marginTop: '16px' }}>
                  <LoadingButton loading={loading} fullWidth type='submit' onClick={handlerOnclick} variant='contained'>
                    Proceder con el Pago <i className='tabler-arrow-narrow-right' />
                  </LoadingButton>
                  {/* <Button fullWidth variant='contained' onClick={handlerOnclick}>
                  </Button> */}
                </Grid>
                <Grid style={{ marginTop: '20px' }}>
                  <Typography gridAutoRows={3}>
                    Al continuar, aceptas nuestros Términos de Servicio y Política de Privacidad. Ten en cuenta que los
                    pagos no son reembolsables.
                  </Typography>
                </Grid>

                <Grid style={{ marginTop: 'auto', width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <Button
                    variant='contained'
                    color='error'
                    onClick={() => {
                      window.location.reload()
                      SalirdaPay()
                    }}
                  >
                    Salir <i className='tabler-logout' />
                  </Button>
                </Grid>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  ) : null
}

export default PaymentCardNet
