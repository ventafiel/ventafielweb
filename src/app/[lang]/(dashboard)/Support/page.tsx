'use client'

import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'
import { GetRequestCard } from '@/libs/ContactosApi/ContactosRequestApi'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import CardStatVertical from '@/components/support/Vertical'
import TableSupport from '@/components/support/TableSupport'
import { useEffect, useState } from 'react'

/* const MonthMap: { [key: string]: number } = {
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
} */

const Page = () => {
  type CardsType = {
    satisfaccion: number
    slaCumplimiento: number
    solicitudesDiariasCerradas: never[]
    solicitudesPendientes: number
    solicitudesPorMes: { months: number; total: number }[]
  }

  const [Cards, SetCards] = useState<CardsType>()

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [updateCards, setUpdateCards] = useState(false)
  const [deleteCards, setDeleteCards] = useState(false)

  const handleUpdateCards = () => {
    setUpdateCards(updateCards => !updateCards)
  }

  const handleDeleteCards = () => {
    setDeleteCards(deleteCards => !deleteCards)
  }

  useEffect(() => {
    GetRequestCard(valor.clientcode).then(response => {
      SetCards(prevState => ({ ...prevState, ...response }))
    })
  }, [updateCards, deleteCards])

  const Theme = useTheme()

  console.log('Cards')
  console.log(Cards)

  return (
    <div>
      <Grid container spacing={{ xs: 2, md: 3 }} style={{ display: 'flex' }}>
        <Grid item xs={2.4}>
          <CardStatVertical
            title='Solicitudes Pendientes'
            subtitle=''
            stats={String(Cards?.solicitudesPendientes)}
            avatarColor='error'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
          />
        </Grid>
        <Grid item xs={2.4}>
          <CardStatVertical
            title='Solicitudes Diarias Cerradas'
            subtitle=''
            stats={`${Cards?.solicitudesDiariasCerradas[0] == undefined ? 0 : Cards.solicitudesDiariasCerradas[0]}`}
            avatarColor='success'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
          />
        </Grid>
        <Grid item xs={2.4}>
          <CardStatVertical
            title='Solicitudes Por Mes'
            subtitle={`${Cards?.solicitudesPorMes[0]?.months == undefined ? '' : 'Mes de ' + Cards.solicitudesPorMes[0]?.months}`}
            stats={` ${Cards?.solicitudesPorMes[0]?.total == undefined ? 0 : Cards.solicitudesPorMes[0]?.total}`}
            avatarColor='warning'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
          />
        </Grid>
        <Grid item xs={2} lg={2.4}>
          <RadialBarChart
            title='Cumplimiento SLA'
            subheader=''
            Total={String(Cards?.slaCumplimiento)}
            Porcertanje={String(Cards?.slaCumplimiento)}
            chartColor={[Theme.palette.warning.main]}
          />
        </Grid>
        <Grid item xs={2.4}>
          <RadialBarChart
            title='Indice de Satisfaccion'
            subheader=''
            Total={String(Cards?.satisfaccion)}
            Porcertanje={String(Cards?.satisfaccion)}
            chartColor={[Theme.palette.error.main]}
          />
        </Grid>
        <Grid item xs={12}>
          <TableSupport handleUpdateCards={handleUpdateCards} handleDeleteCards={handleDeleteCards} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
