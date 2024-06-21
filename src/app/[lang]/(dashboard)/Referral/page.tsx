'use client'
import LineAreaYearlySalesChart from "@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart";
import RadialBarChart from "@/components/LoyaltyComponents/Clientes/RadialBarChart";
import CardStatsVertical from "@/components/card-statistics/Vertical";
import { useTheme } from '@mui/material/styles'
import { Grid } from "@mui/material";
import DistributedBarChartOrder from "@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder";
import { AppReactApexReferrissCharts } from "@/components/LoyaltyComponents/Clientes/AppReactApexReferrisCharts";
import TableReferimientos from "@/components/Referral/TableReferred";
import { useEffect, useState } from "react";
import UseFidelizacionHook from "@/hooks/UseFidelizacionRequestApi";
import {GetReferimientos} from "@/libs/ReferimientosAPi/ReferimientosRequest"

export default function Referral() {

  const Valores = JSON.parse(localStorage.getItem("Values")!)

  const DataRequest = UseFidelizacionHook(GetReferimientos, Valores.empresaId)

  const [Data, SetData] = useState([])

  useEffect(() => {
    if(DataRequest.data && typeof DataRequest.data === 'object'){
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  function GetValuSeriesMonth() {
    const value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

    // if (CardData.consumosLastYearByMonth) {
    //   CardData.consumosLastYearByMonth.forEach(element => {
    //     value.map(x => {
    //       x.data[MonthMap[element.months]] = element.count
    //     })
    //   })
    // } else {
    //   value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
    // }

    return value
  }

  const value = [8, 1, 2, 0, 5]

  const FacturasPerMonths = GetValuSeriesMonth()
  const Theme = useTheme()
  
  return (
    <div style={{ display: 'flex' }}>
      <Grid  container spacing={6}>
      <Grid item xs={8} sm={6} md={4} lg={2.2}>
        <LineAreaYearlySalesChart
              title='Usuarios Referidos'
              subheader='Ultimo Mes'
              Total={20}
              Porcertanje={10}
              series={FacturasPerMonths}
              height='300px'
              width='220px'
            />
      </Grid>
      <Grid item xs={8} sm={6} md={4} lg={2.2}>
        <RadialBarChart
         title='Indice de Conversion Referido'
         subheader=''
         Total={'10k Expense More than Last Month'}
         Porcertanje={String(10)}
         chartColor={[Theme.palette.warning.main]}
         width="220px"
         height="300px"/>
      </Grid>
      <Grid item xs={8} sm={6} md={4} lg={2.2}>
        <DistributedBarChartOrder
          title='Conversiones Pendientes'
          subheader='Este mes'
          Total={10+'K'}
          Porcertanje='19.05%'
          series={FacturasPerMonths}
          actionSelectedColor={Theme.palette.action.selected}
          width="220px"
          height="300px">

        </DistributedBarChartOrder>
      </Grid> 
      <Grid item xs={8} sm={6} md={4} lg={2.2}>
        <CardStatsVertical
                   title='Promedio de referidos diarios'
                   subtitle='Last Week'
                   stats={String(10) + 'k'}
                   avatarColor='success'
                   avatarIcon='tabler-currency-dollar'
                   avatarSkin='light'
                   avatarSize={44}
                   avatarIconSize={28}
                   chipText={String(10) + 'k'}
                   chipColor='success'
                   chipVariant='tonal'
                   height='300px'
                   width='220px'
        />
        </Grid>

        <Grid item xs={8} sm={6} md={4} lg={2.2}>
          <AppReactApexReferrissCharts
                       title='Generated Leads'
                       subheader='Montly Reports'
                       monto={20}
                       percent={'10%'}
                       serverMode="dark" 
                       series={value}
                       height='300px'
                       width='350px' >

          </AppReactApexReferrissCharts>
        </Grid>

        <Grid item xs={12}>
          <TableReferimientos ProductosData={Data != null ? Data : []}/>
        </Grid>

      </Grid>
    </div>
  )
}
