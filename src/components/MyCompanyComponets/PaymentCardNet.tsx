'use client'

import { Box, Button, Card, CardContent, CardHeader, Grid, Typography } from '@mui/material'
import type { ChangeEvent } from 'react'
import { useEffect, useState } from 'react'
import { GetCustomer } from '@/libs/MiEmpresaApi/MetodosdePago'
import CustomInputHorizontalPay from '@/components/MyCompanyComponets/EstadoCuenta/CustomInputHorizontalPay'
import type { CustomInputHorizontalDataW } from '@/@core/components/custom-inputs/types'

import type { CustomerResponse } from '@/types/apps/MiEmpresa/CustomerResponse'
import { useShallow } from 'zustand/react/shallow'
import { useFacturasSelecionadasStore } from '@/data/FacturaStore'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'

type Props = {
  datainvoice?: any
  DataCreditCard?: CustomerResponse[]
  visible: boolean
  SalirdaPay: () => void
}

function PaymentCardNet({ visible, SalirdaPay }: Props) {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [cardsNet, setCardtsNet] = useState<CustomInputHorizontalDataW[]>([])
  const [noCardsAvailable, setNoCardsAvailable] = useState<boolean>(false)

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId,
      usuarioid: 515041
    }

    GetCustomer(params)
      .then(result => {
        if (result.response.paymentProfiles.length > 0) {
          setCardtsNet(result.response.paymentProfiles)
          setNoCardsAvailable(false)
        } else {
          setNoCardsAvailable(true)
        }
      })
      .catch(error => {
        setNoCardsAvailable(true)
        console.error('Error fetching client info:', error)
        setCardtsNet([]) // Ensure it's an array even in case of error
      })
  }, [])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [selectedCard, setSelectedCard] = useState('')

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSelectedCard(event.target.value)
  }

  const facturas = useFacturasSelecionadasStore(useShallow(state => state.facturas))

  const totalImportRemain = facturas.reduce((acc, current: any) => acc + current?.importRemain, 0)

  const params = {
    trxToken: selectedCard,
    order: '001',
    amount: totalImportRemain,
    currency: 'DOP',
    tip: 0,
    descripcion: '',
    customerIP: 'string',
    dataDo: {
      invoice: '0001',
      tax: 0
    },
    empresaid: valor.empresaId
  }

  const handlerOnclick = () => {
    if (!selectedCard) {
      setAlert({ message: 'Por favor, selecciona un método de pago antes de continuar.', severity: 'error' })

      return
    }

    console.log(params)
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  return visible ? (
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
              {cardsNet.length === 0 && !noCardsAvailable ? (
                <Typography variant='body1' color='textSecondary' align='center'>
                  <CircularProgress />
                </Typography>
              ) : noCardsAvailable ? (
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
                  <Button fullWidth variant='contained' onClick={handlerOnclick}>
                    Proceder con el Pago <i className='tabler-arrow-narrow-right' />
                  </Button>
                </Grid>
                <Grid style={{ marginTop: '20px' }}>
                  <Typography gridAutoRows={3}>
                    Al continuar, aceptas nuestros Términos de Servicio y Política de Privacidad. Ten en cuenta que los
                    pagos no son reembolsables.
                  </Typography>
                </Grid>
                <Grid style={{ marginTop: '20px' }}>
                  <Button onClick={SalirdaPay}>Salir</Button>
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
