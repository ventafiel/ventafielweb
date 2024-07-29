'use client'

import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'
import { GetRequestCard } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetRequestCard } from '@/libs/ContactosApi/ContactosRequestApi'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import CardStatVertical from '@/components/card-statistics/Vertical'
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
  const RequestDataCards = UseFidelizacionHook(GetRequestCard, valor.clientcode)

  const [Cards, SetCards] = useState<CardsType>(initialgenearlData)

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
  }

  if (datatransaccionesPormes?.values()) {
    datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0] }]
  }

  const Theme = useTheme()

  return (
    <div>
      <Grid container spacing={{ xs: 2, md: 3 }} style={{ display: 'flex' }}>
        <Grid item xs={2.4}>
          <CardStatVertical
            title='Solicitudes Pendientes'
            subtitle=''
            stats={String(Cards.solicitudesPendientes)}
            avatarColor='error'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            height='200px'
            width='268px'
          />
        </Grid>
        <Grid item xs={2.4}>
          <CardStatVertical
            title='Solicitudes Diarias Cerradas'
            subtitle=''
            stats={`${Cards.solicitudesDiariasCerradas[0] == undefined ? 0 : Cards.solicitudesDiariasCerradas[0]}`}
            avatarColor='success'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            height='200px'
            width='268px'
          />
        </Grid>
        <Grid item xs={2.4}>
          <CardStatVertical
            title='Solicitudes Por Mes'
            subtitle={`${Cards.solicitudesPorMes[0]?.months == undefined ? '' : 'Mes de ' + Cards.solicitudesPorMes[0]?.months}`}
            stats={` ${Cards.solicitudesPorMes[0]?.total == undefined ? 0 : Cards.solicitudesPorMes[0]?.total}`}
            avatarColor='warning'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            height='200px'
            width='268px'
          />
        </Grid>
        <Grid item xs={2} lg={2.35}>
          <RadialBarChart
            title='Cumplimiento SLA'
            subheader=''
            Total={String(Cards.slaCumplimiento)}
            Porcertanje={String(Cards.slaCumplimiento)}
            chartColor={[Theme.palette.warning.main]}
            width='260px'
            height='200px'
          />
        </Grid>
        <Grid item xs={2.2}>
          <RadialBarChart
            title='Indice de Satisfaccion'
            subheader=''
            Total={String(Cards.satisfaccion)}
            Porcertanje={String(Cards.satisfaccion)}
            chartColor={[Theme.palette.error.main]}
            width='272px'
            height='200px'
          />
        </Grid>
        <Grid item xs={12}>
          <TableSupport />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
