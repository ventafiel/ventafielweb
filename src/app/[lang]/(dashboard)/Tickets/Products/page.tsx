'use client'

// import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'

// import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'

// import ChartsStatus from '@/components/Tickets/'

// import CardCentral from '@/components/card-statistics/CardCentral'

import { useEffect, useState } from 'react'
import { GetClientes, GetClientesCards } from '@/libs/Tickets/TicketsMain.js'

// import { TraduccionPages } from '@/utils/TraduccionPages'
//import { useParams } from 'next/navigation'
import { usDollarFormatter } from '@/utils/Formatter'

// import LineAreaDailySalesChart from '@/components/Tickets/LineAreaDailySalesChart'
//import TableClientes from '@/components/Tickets/TableClientes'
import ClientsTable from '@/components/LineaDeCredito/Provedor/Cliente/ClientsTable'

type TicketData = {
  ticketsActivos: number
  ticketsActivosPorMes: {
    months: string
    count: number
  }[]
  ticketsActivosPorcentaje: number
  ticketsInactivos: number
  ticketsInactivosPorcentaje: number
  totalTickets: number
}

type SeriesData = {
  data: number[]
}

export default function Tickets() {
  // const params = useParams()
  // const theme = useTheme()

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params2 = {
    empresaid: valor.empresaId
  }

  const [, setSeries] = useState<SeriesData[] | undefined>(undefined)
  const [, setCxc] = useState('')

  const initialTicketsResponse: TicketData = {
    ticketsActivos: 0,
    ticketsActivosPorMes: [
      { months: 'Enero', count: 0 },
      { months: 'Febrero', count: 0 },
      { months: 'Marzo', count: 0 }
    ],
    ticketsActivosPorcentaje: 0,
    ticketsInactivos: 0,
    ticketsInactivosPorcentaje: 0,
    totalTickets: 0
  }

  const [ticketsCardsRequest, setticketsCardsRequest] = useState<TicketData>(initialTicketsResponse)

  useEffect(() => {
    GetClientesCards(valor.empresaId).then(resp => {
      setticketsCardsRequest(resp)
    })
  }, [])

  useEffect(() => {
    GetClientes(params2).then(resp => {
      setCxc(usDollarFormatter.format(resp.totalCxc))
    })
  }, [])

  useEffect(() => {
    console.log(ticketsCardsRequest.ticketsActivosPorMes.map(items => items.count))
    const series: { data: number[] }[] = [{ data: ticketsCardsRequest.ticketsActivosPorMes.map(items => items.count) }]

    setSeries(series)
  }, [ticketsCardsRequest])

  const [, setTable] = useState<boolean>(true)

  return (
    <>
      <Grid container spacing={6}>
        {/* <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={String(ticketsCardsRequest.totalTickets)}
            title={TraduccionPages(params)?.Tickets.TicketsCards.ClienteTitulo}
            title1v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosConsumidos}
            title2v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosPendientes}
            SubStotal={String(ticketsCardsRequest.ticketsActivos)}
            SubVtotal={String(ticketsCardsRequest.ticketsInactivos)}
            porcertaje=''
            SubSporcertaje={String(ticketsCardsRequest.ticketsActivosPorcentaje.toFixed(2)) + '%'}
            SubVporcertaje={String(ticketsCardsRequest.ticketsInactivosPorcentaje.toFixed(2)) + '%'}
            valor={'10'}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardCentral
            title={TraduccionPages(params)?.Tickets.TicketsCards.totalTitulo}
            subtitle={String(cxc!)}
            stats='0'
            avatarColor='error'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(usDollarFormatter.format(0))}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaDailySalesChart
            series={series!}
            avatarIcon='tabler-users'
            title={TraduccionPages(useParams()).Tickets.TicketsCards.ticketsActivos}
            avatarColor={theme.palette.Slider.primaryTrack}
            Porcertanje={80}
            coloricon='primary'
          ></LineAreaDailySalesChart>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={String(ticketsCardsRequest.totalTickets)}
            title={TraduccionPages(params)?.Tickets.TicketsCards.ClienteTitulo}
            title1v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosConsumidos}
            title2v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosPendientes}
            SubStotal={String(ticketsCardsRequest.ticketsActivos)}
            SubVtotal={String(ticketsCardsRequest.ticketsInactivos)}
            porcertaje=''
            SubSporcertaje={String(ticketsCardsRequest.ticketsActivosPorcentaje.toFixed(2)) + '%'}
            SubVporcertaje={String(ticketsCardsRequest.ticketsInactivosPorcentaje.toFixed(2)) + '%'}
            valor={'10'}
          />
        </Grid> */}

        <Grid item xs={12}>
          <ClientsTable isTickets={true} setTable={setTable} />
          {/*<TableClientes param={useParams()} />*/}
        </Grid>
      </Grid>
    </>
  )
}
