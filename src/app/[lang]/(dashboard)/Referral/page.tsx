'use client'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import { AppReactApexReferrissCharts } from '@/components/LoyaltyComponents/Clientes/AppReactApexReferrisCharts'
import TableReferimientos from '@/components/Referral/TableReferred'
import { useEffect, useState } from 'react'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetReferimientos, GetReferimientosCards } from '@/libs/ReferimientosAPi/ReferimientosRequest'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

export default function Referral() {
  const Valores = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = UseFidelizacionHook(GetReferimientos, Valores.empresaId)
  const DataRequestCards = UseFidelizacionHook(GetReferimientosCards, Valores.empresaId)

  const [Data, SetData] = useState([])

  //const [cards, SetCards] = useState([])

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    }

    if (DataRequestCards.data && typeof DataRequestCards.data === 'object') {
      //SetCards(...[DataRequestCards.data])
    }
  }, [DataRequest.data, DataRequestCards.data])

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
      <Grid container spacing={6}>
        <Grid item xs={8} sm={6} md={4} lg={2.2}>
          <LineAreaYearlySalesChart
            title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.UsuariosReferidos.titulo}
            subheader={TraduccionPages(useParams())?.Referimiento.ReferidosCards.UsuariosReferidos.subtitulo}
            Total={20}
            Porcertanje={10}
            series={FacturasPerMonths}
            height='300px'
            width='220px'
          />
        </Grid>
        <Grid item xs={8} sm={6} md={4} lg={2.2}>
          <RadialBarChart
            title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Indice.titulo}
            subheader=''
            Total={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Indice.subtitulo}
            Porcertanje={String(10)}
            chartColor={[Theme.palette.warning.main]}
          />
        </Grid>
        <Grid item xs={8} sm={6} md={4} lg={2.2}>
          <DistributedBarChartOrder
            title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Conversiones.titulo}
            subheader={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Conversiones.subtitulo}
            Total={10 + 'K'}
            Porcertanje='19.05%'
            series={FacturasPerMonths}
            actionSelectedColor={Theme.palette.action.selected}
            width='220px'
            height='300px'
          ></DistributedBarChartOrder>
        </Grid>
        <Grid item xs={8} sm={6} md={4} lg={2.2}>
          <CardStatsVertical
            title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Promedio.titulo}
            subtitle={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Promedio.subtitulo}
            stats={String(10) + 'k'}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10) + 'k'}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={8} sm={6} md={4} lg={2.2}>
          <AppReactApexReferrissCharts
            title={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Clientes.titulo}
            subheader={TraduccionPages(useParams())?.Referimiento.ReferidosCards.Clientes.subtitulo}
            monto={20}
            percent={'10%'}
            serverMode='dark'
            series={value}
            height='300px'
            width='350px'
          ></AppReactApexReferrissCharts>
        </Grid>

        <Grid item xs={12}>
          <TableReferimientos ProductosData={Data != null ? Data : []} />
        </Grid>
      </Grid>
    </div>
  )
}
