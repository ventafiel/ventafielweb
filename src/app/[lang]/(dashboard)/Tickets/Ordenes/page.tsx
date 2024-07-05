'use client'

import StatisticsCards from '@/components/Tickets/StatisticsCards'
import TicketsOrdenTable from '@/components/Tickets/TicketsOrdenTable'
import { GetTicketOrdenCards } from '@/libs/Tickets/TicketsMain'
import { useState } from 'react'

import type { ThemeColor } from '@core/types'
import { Grid } from '@mui/material'

type DataType = {
  icon: string
  stats: string
  title: string
  color: ThemeColor
}

export default function Ordenes() {
  const [DatosCards, setDatosCards] = useState<any>({
    ordenesConteo: 0,
    ordenesTotal: 0,
    ticketsPendientes: 0,
    ticketsActivos: 0,
    ticketsInactivos: 0
  })

  const params = {
    empresaid: 8,
    clienteid: 293
  }

  GetTicketOrdenCards(params).then(respon => {
    setDatosCards(respon)
  })

  const data: DataType[] = [
    {
      stats: DatosCards.ordenesConteo,
      title: 'Ordenes ',
      color: 'primary',
      icon: 'tabler-checkup-list'
    },
    {
      color: 'warning',
      stats: DatosCards.ticketsPendientes,
      title: 'Por Consumir',
      icon: 'tabler-rotate-clockwise-2'
    },
    {
      color: 'primary',
      stats: DatosCards.ordenesTotal,
      title: 'Total',
      icon: 'tabler-ticket'
    },
    {
      stats: DatosCards.ordenesConteo,
      color: 'success',
      title: 'Activos',
      icon: 'tabler-circle-check'
    },
    {
      stats: DatosCards.ticketsInactivos,
      color: 'secondary',
      title: 'Inactivo',
      icon: 'tabler-circle-x'
    }
  ]

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <StatisticsCards data={data} />
        </Grid>
        <Grid item xs={12}>
          <TicketsOrdenTable />
        </Grid>
      </Grid>
    </>
  )
}
