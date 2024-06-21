'use client'

import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'
import { GetRequest, GetRequestCard } from '@/libs/ContactosApi/ContactosRequestApi'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import TableSupport from '@/components/support/TableSupport'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { useEffect, useState } from 'react'

const MonthMap: { [key: string]: number } = {
  January: 0,
  February: 1,
  March: 2,
  April: 3,
  May: 4,
  June: 5,
  July: 6,
  August: 7,
  September: 8,
  October: 9,
  November: 10,
  December: 11
}

const Page = () => {
  const [datos] = useState({
    satisfaccion: 0,
    slaCumplimiento: 0,
    solicitudesDiariasCerradas: [],
    solicitudesPendientes: 0,
    solicitudesPorMes: []
  })

  type CardsType = {
    satisfaccion: number
    slaCumplimiento: number
    solicitudesDiariasCerradas: never[]
    solicitudesPendientes: number
    solicitudesPorMes: { months: number; total: number }[]
  }

  type AddGeneralsDataProps = {
    datos?: CardsType
  }

  const initialgenearlData: AddGeneralsDataProps['datos'] = {
    satisfaccion: datos.satisfaccion,
    slaCumplimiento: datos.slaCumplimiento,
    solicitudesDiariasCerradas: datos.solicitudesDiariasCerradas,
    solicitudesPendientes: datos.solicitudesPendientes,
    solicitudesPorMes: datos.solicitudesPorMes
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode)
  const RequestDataCards = UseFidelizacionHook(GetRequestCard, valor.clientcode)

  const [Cards, SetCards] = useState<CardsType>(initialgenearlData)
  const [data, setData] = useState([RequestData])

  useEffect(() => {
    if (RequestData.data && typeof RequestData.data === 'object') {
      setData(...[RequestData.data])
    }
  }, [RequestData.data])

  useEffect(() => {
    if (RequestDataCards.data && typeof RequestDataCards.data === 'object') {
      SetCards(prevState => ({ ...prevState, ...RequestDataCards.data }))
    }
  }, [RequestDataCards.data])

  let datatransaccionesPormes

  if (Cards.solicitudesPorMes) {
    Cards.solicitudesPorMes.sort((a, b) => {
      return MonthMap[a.months] - MonthMap[b.months]
    })
    datatransaccionesPormes = [
      {
        data: Cards.solicitudesPorMes.map(item => item.total)
      }
    ]
    console.log(datatransaccionesPormes, 'mes')
  }

  if (datatransaccionesPormes?.values()) {
    datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0] }]
  }

  const Theme = useTheme()

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-clipboard-text'
            series={datatransaccionesPormes!}
            title='Solicitudes del año'
            avatarColor={Theme.palette.warning.main}
            Porcertanje={80}
            coloricon='error'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            actionSelectedColor={Theme.palette.warning.main}
            series={datatransaccionesPormes!}
            width='320px'
            height='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Solicitudes Pendientes'
            subtitle='Ultima Semana'
            stats={String(Cards.solicitudesPendientes)}
            avatarColor='error'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText='+24.67%'
            chipColor='error'
            chipVariant='tonal'
            height="250px"
            width="220px"/>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title='Cumplimiento SLA'
            subheader='Expenses more'
            Total={String(Cards.slaCumplimiento)}
            Porcertanje={String(Cards.slaCumplimiento)}
            chartColor={[Theme.palette.warning.main]}
            width='320px'
            height='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title='Indice de Satisfaccion'
            subheader='Than Last Month'
            Total={String(Cards.satisfaccion)}
            Porcertanje={String(Cards.satisfaccion)}
            chartColor={[Theme.palette.error.main]}
            width='320px'
            height='220px'
          />
        </Grid>
        <Grid item xs={12}>
          <TableSupport Data={data != undefined ? data : []} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
