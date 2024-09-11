'use client'

import StatisticsCards from '@/components/Tickets/StatisticsCards'
import TicketsOrdenTable from '@/components/Tickets/TicketsOrdenTable'
import { GetTicketOrdenCards } from '@/libs/Tickets/TicketsMain'
import { useEffect, useState } from 'react'

import type { ThemeColor } from '@core/types'
import { Grid } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { usDollarFormatter } from '@/utils/Formatter'
import { useTour } from '@reactour/tour'

type DataType = {
  icon: string
  stats: string
  title: string
  color: ThemeColor
}

export default function Ordenes() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(5)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [DatosCards, setDatosCards] = useState<any>({
    ordenesConteo: 0,
    ordenesTotal: 0,
    ticketsPendientes: 0,
    ticketsActivos: 0,
    ticketsInactivos: 0
  })

  const params = {
    empresaid: valor.empresaId
  }

  useEffect(() => {
    GetTicketOrdenCards(params).then(respon => {
      setDatosCards(respon)
    })
  }, [])

  const data: DataType[] = [
    {
      stats: DatosCards.ordenesConteo,
      title: TraduccionPages(useParams()).Tickets.OrdenesCard.ordenes,
      color: 'primary',
      icon: 'tabler-checkup-list'
    },
    {
      color: 'warning',
      stats: usDollarFormatter.format(DatosCards.ticketsPendientes),
      title: TraduccionPages(useParams()).Tickets.OrdenesCard.porConsumir,
      icon: 'tabler-rotate-clockwise-2'
    },
    {
      color: 'primary',
      stats: usDollarFormatter.format(DatosCards.ordenesTotal),
      title: TraduccionPages(useParams()).Tickets.OrdenesCard.total,
      icon: 'tabler-ticket'
    },
    {
      stats: DatosCards.ordenesConteo,
      color: 'success',
      title: TraduccionPages(useParams()).Tickets.OrdenesCard.activos,
      icon: 'tabler-circle-check'
    },
    {
      stats: usDollarFormatter.format(DatosCards.ticketsInactivos),
      color: 'secondary',
      title: TraduccionPages(useParams()).Tickets.OrdenesCard.inactivos,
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
