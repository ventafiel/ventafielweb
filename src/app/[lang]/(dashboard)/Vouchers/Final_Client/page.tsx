'use client'

import TableComprobanteClienteFinal from '@/components/Comprobantes/ClienteFinalTable'
import { Grid } from '@mui/material'
import AppReactApexSalesCharts from '@/components/LoyaltyComponents/Clientes/AppReactApexSalesCharts'
import { useTour } from '@reactour/tour'
import { useEffect } from 'react'

// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
// import { GetAllFinalClients } from '@/libs/ComprobantesApi/ClienteFinalRequest'
// import { useEffect, useState } from 'react'

export default function Client_Final() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(23)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  // const Values = JSON.parse(localStorage.getItem("Values")!);
  // const DataRequest = UseFidelizacionHook(GetAllFinalClients, Values.rnc)

  // const [Data, SetData] = useState([DataRequest])

  // useEffect(()=> {
  //     if(DataRequest.data && typeof DataRequest.data === "object"){
  //         SetData(...[DataRequest.data])
  //     }
  // }, [DataRequest.data])

  const value = [{ data: [0, 0, 2, 0, 0, 0, 0, 4, 8, 0, 0, 0] }]

  return (
    <div style={{ display: 'flex' }}>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={12}>
          <AppReactApexSalesCharts
            title='Clientes Finales'
            subheader='Yearly Earnings OverView'
            serverMode='dark'
            series={value}
          />
        </Grid>

        <Grid item xs={12}>
          <TableComprobanteClienteFinal />
        </Grid>
      </Grid>
    </div>
  )
}
