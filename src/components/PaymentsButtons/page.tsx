'use client'
import { useFacturasSelecionadasStore } from '@/data/FacturaStore'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetInfoKeys } from '@/libs/MiEmpresaApi/UserTerminales'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import React, { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Alert, Box, Button, Snackbar } from '@mui/material'

type Props = {
  callback: () => void
}

interface PayPalInfo {
  PayPalClientKey: string
  PayPalSupplierKey: string
  ActivePaymentMethod: string
  Efectivo?: boolean | number | string
  efectivo?: boolean | number | string

}

const normalizePaymentMethod = (value?: string) =>
  String(value ?? '')
    .trim()
    .toLowerCase()

const normalizeBooleanFlag = (value: any) => {
  return value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true'
}

const isCashPaymentFlagEnabled = (data: any) => {
  if (data?.Efectivo !== undefined && data?.Efectivo !== null) return normalizeBooleanFlag(data.Efectivo)
  if (data?.efectivo !== undefined && data?.efectivo !== null) return normalizeBooleanFlag(data.efectivo)


  return false
}

const PaymentsButton = ({ callback }: Props) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionHook(GetInfoKeys, valor.empresaId)

  const [paypalClientKey, setPaypalClientKey] = useState<string>('')
  const [paypalSupplierKey, setPaypalSupplierKey] = useState<string>('')
  const [activePaymentMethod, setActivePaymentMethod] = useState<string>('')
  const [responsepayment, setresponsepayment] = useState<any>()
  const [openSnackbar, setOpenSnackbar] = useState<boolean>(false)
  const facturas = useFacturasSelecionadasStore(useShallow(state => state.facturas))

  useEffect(() => {
    if (DataRequest.data && DataRequest.data.length > 0) {
      const info = DataRequest.data[0] as PayPalInfo

      setPaypalClientKey(info.PayPalClientKey || '')
      setPaypalSupplierKey(info.PayPalSupplierKey || '')

      // Efectivo puede venir como bandera del backend aunque ActivePaymentMethod no venga lleno.
      const hasCashPayment = isCashPaymentFlagEnabled(info)

      setActivePaymentMethod(hasCashPayment ? 'Efectivo' : info.ActivePaymentMethod || '')
    }
  }, [DataRequest.data])

  useEffect(() => {
    window.localStorage.setItem('facturas', JSON.stringify(facturas))
  }, [facturas])

  const getInvoices = () => {
    const data = JSON.parse(window.localStorage.getItem('facturas') ?? '')

    return data
  }

  useEffect(() => {
    // const params=({
    //   description: p,
    //   methodPaymentId: params.methodPaymentId,
    //   amount: params.amount,
    //   paymentdate: params.paymentdate,
    //   status: params.status
    // })
    // InsertPaymentRegistration(params)
  }, [responsepayment])

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false)
    callback()
  }

  const handleCashPayment = () => {
    const facturas = getInvoices()

    if (!facturas || facturas.length === 0) {
      setOpenSnackbar(true)

      return
    }

    const paymentResponse = {
      method: 'Efectivo',
      status: 'pending',
      facturas
    }

    window.localStorage.setItem('paymentMethod', 'Efectivo')
    window.localStorage.setItem('paymentResponse', JSON.stringify(paymentResponse))
    setresponsepayment(paymentResponse)
    callback()
  }

  const normalizedPaymentMethod = normalizePaymentMethod(activePaymentMethod)
  const isCashPaymentActive = normalizedPaymentMethod === 'pago efectivo' || normalizedPaymentMethod === 'efectivo'

  return (
    <>
      {isCashPaymentActive && (
        <Box sx={{ width: '100%', mb: paypalClientKey ? 3 : 0 }}>
          <Button
            fullWidth
            variant='outlined'
            color='success'
            startIcon={<i className='tabler-cash' />}
            onClick={handleCashPayment}
            sx={{
              height: 52,
              justifyContent: 'center',
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Pago en efectivo
          </Button>
        </Box>
      )}

      {paypalClientKey && (
        <PayPalScriptProvider
          options={{
            clientId: paypalClientKey,
            currency: 'USD'
          }}
        >
          <PayPalButtons
            style={{ layout: 'horizontal', color: 'white' }}
            createOrder={async () => {
              const facturas = getInvoices()

              if (facturas && facturas.length == 0) {
                setOpenSnackbar(true)

                return
              }

              const res = await fetch('/api/pagos', {
                method: 'POST',
                body: JSON.stringify({ facturas, paypalClientKey, paypalSupplierKey })
              })

              const data = await res.json()

              return data.result
            }}
            onApprove={async (data, actions) => {
              await actions.order?.capture().then(respuesta => {
                setresponsepayment(respuesta)
              })
              callback()
            }}
          />
        </PayPalScriptProvider>
      )}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity='warning'
          sx={{
            width: '100%',
            backgroundColor: '#ed6c02',
            color: '#fff',
            '& .MuiAlert-icon': { color: '#fff' }
          }}
        >
          No hay facturas seleccionadas
        </Alert>
      </Snackbar>
      {/* Otros proveedoress */}
    </>
  )
}

export default PaymentsButton
