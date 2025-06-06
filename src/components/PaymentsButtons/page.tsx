'use client'
import { useFacturasSelecionadasStore } from '@/data/FacturaStore'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetInfoKeys } from '@/libs/MiEmpresaApi/UserTerminales'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import React, { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'

// import type { PayPalResponse } from '@/types/ResponsePaymetType'

// import { PayPalResponse } from '@/types/PayPalResponse'

type Props = {
  callback: () => void
}

interface PayPalInfo {
  PayPalClientKey: string;
  PayPalSupplierKey: string;
 
}



const PaymentsButton = ({ callback }: Props) => {

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionHook(GetInfoKeys, valor.empresaId);

 
  const [paypalClientKey, setPaypalClientKey] = useState<string>('')
  const [paypalSupplierKey, setPaypalSupplierKey] = useState<string>('')

  
  const [responsepayment, setresponsepayment] = useState<any>()
  const facturas = useFacturasSelecionadasStore(useShallow(state => state.facturas))
  
     
  useEffect(() => {
    if (DataRequest.data && DataRequest.data.length > 0) {
      const info = DataRequest.data[0] as PayPalInfo;

      setPaypalClientKey(info.PayPalClientKey || '')
      setPaypalSupplierKey(info.PayPalSupplierKey || '')
      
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

  return (
   <>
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
             alert('No hay facturas seleccionadas')
             callback()

             return
           }

           const res = await fetch('/api/pagos', {
             method: 'POST',

             body: JSON.stringify({facturas,paypalClientKey,paypalSupplierKey})
           })

           const data = await res.json()

           return data.result
         }}
         onApprove={async (data, actions) => {
           // const { orderID, payerID, billingToken, paymentID /*paymentSource*/ } = data
           
           await actions.order?.capture().then(respuesta => {
             setresponsepayment(respuesta)
           })
           callback()

           /*
                 info de pago luego que el cliente acepta el monto
             billingToken: null
             facilitatorAccessToken: "A21AALyQ4BtjuY2iV8DTjWTRQuWnKfj55-oCsN8_UXl4zr8GEexms-eaJSNKICcv97prssZKwDcnprgK96IPGTnDcse3N7thA"
             orderID: "5J0358467T920360L"
             payerID: "KSQ7C8S8PGBKN"
             paymentID: "5J0358467T920360L"
             paymentSource: "paypal"
          */
           //actions.order.capture();
         }}
       />
     </PayPalScriptProvider>
   )}
   {/* Otros proveedoress  */}
 </>
  )
}

export default PaymentsButton
