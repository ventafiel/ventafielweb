'use client'

import { useTheme } from '@mui/material/styles'
import { Grid /*, Card, CardContent*/ } from '@mui/material'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
import ChartsStatus from '@/components/Tickets/ChartsStatus'
import type { ThemeColor } from '@core/types'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import TicketsMainTable from '@/components/Tickets/TicketsMainTable/TicketsMainTable'
import { useEffect, useState } from 'react'
import { GetTickets /*, GetTicketsCards */ } from '@/libs/Tickets/TicketsMain.js'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

type TicketsSchema = {
  ticketid?: string
  clienteid?: number
  empresaid?: number
  secuencia?: number
  densecuencia?: number
  factura?: string
  valor?: number
  clienteNombre?: string
  sucursalConsumo?: string
  consumo_fecha?: string
  consumo_usuario?: string
  consumo_producto?: string
  consumo_cantidad?: number
  fecha_emision?: string
  estado?: string
  ordenid?: number
  ncf?: string
  terminal?: string
  fecha_vence?: string
  fechaCancelado?: string
  ordencapturada?: string
  referencia?: string
  cedula?: string
  consumidor_fisico?: string
}

type TicketsParamsSchema = {
  clienteid?: number | null
  empresaid?: number | null
  fecha_inicio?: Date | null
  fecha_fin?: Date | null
  terminal?: string | null
  valor?: number | null
  secuencia_inicio?: number | null
  secuencia_fin?: number | null
  lugar_consumo?: string | null
  numero_ticket?: string | null
  status?: string | null
}

// type ticketsCardsDataSchema = {
//   activeTicketsThisYear: {
//     total: number
//     count: number
//   }
//   inactiveTicketsThisYear: {
//     total: number
//     count: number
//   }
//   ticketsThisYear: {
//     total: number
//     count: number
//   }
//   newClient: number
//   ticketVendidosPorMes: [
//     {
//       months: string
//       total: number
//     }
//   ]
//   activeTicketsPorcentage: number
//   inactiveTicketsPorcentage: number
// }

let TicketsRequestAfterFilter: TicketsSchema[] = []

export default function Tickets() {
  const params = useParams()
  const theme = useTheme()

  const [filtersCounter, setfiltersCounter] = useState(0)

  const [ticketsParams, setticketsParams] = useState<TicketsParamsSchema>({
    clienteid: null,
    empresaid: 293,
    fecha_inicio: new Date('2024-06-11'),
    fecha_fin: new Date('2024-06-11'),
    terminal: null,
    valor: null,
    secuencia_inicio: null,
    secuencia_fin: null,
    lugar_consumo: null,
    numero_ticket: null,
    status: null
  })

  const [ticketsState, setticketsState] = useState<TicketsSchema[]>([])

  //const [ticketsCardsState, setticketsCardsState] = useState<ticketsCardsDataSchema>()

  // lamada a data de tickets
  const tickets: any = UseFidelizacionHook(GetTickets, ticketsParams)

  //const ticketsCardsRequest: any = UseFidelizacionHook(GetTicketsCards, 293)
  const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  const FiltersCall = async function (
    branch: string,
    initDate: Date,
    endDate: Date,
    state: string,
    clients: number,
    terminal: string,
    ticketNumber: string,
    value: number,
    initSequence: number,
    endSequence: number,
    ncf: string,
    bill: string,
    filterCounter: number
  ) {
    setticketsParams({
      clienteid: clients,
      empresaid: 293,
      fecha_inicio: new Date('2024-06-11'),
      fecha_fin: new Date('2024-06-11'),
      terminal: terminal,
      valor: value,
      secuencia_inicio: initSequence,
      secuencia_fin: endSequence,
      lugar_consumo: branch,
      numero_ticket: ticketNumber,
      status: state
    })

    TicketsRequestAfterFilter = await GetTickets(ticketsParams)
    setfiltersCounter(filterCounter)
  }

  useEffect(() => {
    console.log('tickets: ', tickets)
    setticketsState(tickets.data)
  }, [tickets.data])

  useEffect(() => {
    setticketsState(TicketsRequestAfterFilter)
  }, [filtersCounter])

  // const value: any = []
  type DataType = {
    title: string
    chipText: string
    progress: number
    subtitle: string
    chipColor?: ThemeColor
    progressColor?: ThemeColor
  }

  const data: DataType[] = [
    {
      progress: 85,
      chipText: '+92k',
      chipColor: 'success',
      title: TraduccionPages(params)?.Tickets.TicketsCards.ticketsActivos,
      subtitle: TraduccionPages(params)?.Tickets.TicketsCards.ticketsNewSus
    },
    {
      progress: 65,
      chipText: '+38k',
      chipColor: 'success',
      progressColor: 'error',
      title: TraduccionPages(params)?.Tickets.TicketsCards.ticketsInactivos,
      subtitle: TraduccionPages(params)?.Tickets.TicketsCards.ticketsNewOrd
    }
  ]

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={'10'}
            title={TraduccionPages(params)?.Tickets.TicketsCards.emitidosTitulo}
            title1v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosConsumidos}
            title2v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosPendientes}
            SubVtotal={'10'}
            SubStotal={'10'}
            porcertaje=''
            SubVporcertaje={'10' + '%'}
            SubSporcertaje={'10' + '%'}
            valor={'10'}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <ChartsStatus data={data} title={TraduccionPages(params)?.Tickets.TicketsFiltro.titulo} />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title={TraduccionPages(params)?.Tickets.TicketsCards.ventasTitulo}
            subheader=''
            Total='$150'
            Porcertanje='19.05%'
            series={series}
            actionSelectedColor={theme.palette.action.selected}
            width='320px'
            height='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title={TraduccionPages(params)?.Tickets.TicketsCards.totalTitulo}
            subtitle={TraduccionPages(params)?.Tickets.TicketsCards.totalSemana}
            stats={String(10)}
            avatarColor='success'
            avatarIcon='tabler-users-group'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='success'
            chipVariant='tonal'
            height='250px'
            width='220px'
          />
        </Grid>

        <Grid item xs={12}>
          <TicketsMainTable tableData={ticketsState} FiltersCall={FiltersCall} />
        </Grid>
      </Grid>
    </>
  )
}
