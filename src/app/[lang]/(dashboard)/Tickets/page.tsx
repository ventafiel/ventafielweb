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
import { GetTickets, GetTicketsCards } from '@/libs/Tickets/TicketsMain.js'

// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { usDollarFormatter } from '@/utils/Formatter'
import { useTour } from '@reactour/tour'
import { useAtom } from 'jotai'
import { paginationTickets } from '@/components/Tickets/TicketsMainTable/TicketsMainFilters/atom'

//import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'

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
  total?: number
}

export type TicketsParamsSchema = {
  clienteid?: number | null
  empresaid?: number | null
  mes: number,
  year: number,
  terminal?: string | null
  valor?: number | null
  secuencia_inicio?: number | null
  secuencia_fin?: number | null
  lugar_consumo?: string | null
  numero_ticket?: string | null
  status?: string | null
  factura?: string | null
  ncf?: string | null
  page: number
  rows: number
}
type TicketData = {
  total: number
  count: number
}

type TicketVendidoPorMes = {
  months: string
  total: number
}

type TicketsResponse = {
  activeTicketsThisYear: TicketData
  inactiveTicketsThisYear: TicketData
  consumedTicketsThisYear: TicketData
  ticketsThisYear: TicketData
  clientesTickets: TicketData
  newClient: number
  ticketVendidosPorMes: TicketVendidoPorMes[]
  activeTicketsPorcentage: number
  inactiveTicketsPorcentage: number
  consumedTicketsPorcentage: number
}

let TicketsRequestAfterFilter: TicketsSchema[] = []

export default function Tickets() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const params = useParams()
  const theme = useTheme()

  const [filtersCounter, setfiltersCounter] = useState(0)
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [pagination, setPagination] = useAtom(paginationTickets);

  const [ticketsParams, setticketsParams] = useState<TicketsParamsSchema>({
    clienteid: null,
    empresaid: valor.empresaId,
    mes: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    terminal: null,
    valor: null,
    secuencia_inicio: null,
    secuencia_fin: null,
    lugar_consumo: null,
    numero_ticket: null,
    status: null,
    page: pagination.page,
    rows: pagination.rows
  })

  const [ticketsState, setticketsState] = useState<TicketsSchema[]>([])

  const initialTicketsResponse: TicketsResponse = {
    activeTicketsThisYear: {
      total: 0,
      count: 0
    },
    inactiveTicketsThisYear: {
      total: 0,
      count: 0
    },
    ticketsThisYear: {
      total: 0,
      count: 0
    },
    consumedTicketsThisYear: {
      total: 0,
      count: 0
    },

    clientesTickets: {
      total: 0,
      count: 0
    },
    newClient: 0,
    ticketVendidosPorMes: [],
    activeTicketsPorcentage: 0,
    inactiveTicketsPorcentage: 0,
    consumedTicketsPorcentage: 0
  }

  const [ticketsCardsRequest, setticketsCardsRequest] = useState<TicketsResponse>(initialTicketsResponse)

  const fetchCardsData = async () => {
    try {
      const response = await GetTicketsCards(valor.empresaId)

      setticketsCardsRequest(response)
    } catch (error) {

      console.error('Error fetching tickets cards data:', error)
    }
  }

  useEffect(() => {
    fetchCardsData()
  }, [])

  // function TicketsPage() {
  //   const {
  //     data: ticketsData,
  //     loading,

  //   } = UseFidelizacionHook(GetTickets, {})

  //   if (loading) return <div>Cargando...</div>


  //   return (
  //     <Grid container spacing={2}>
  //       <Grid item xs={12}>
  //         <TicketsMainTable
  //           tableData={ticketsData}
  //           FiltersCall={FiltersCall}
  //           DatosFiltros={DatosFiltros}
  //         />
  //       </Grid>
  //     </Grid>
  //   )
  // }

  // const fetchData = async () => {
  //   try {
  //     const fetchData = await UseFidelizacionHook(GetTickets, ticketsParams)

  //   } catch (error) {

  //   }

  //   useEffect(() => {
  //     fetchData()
  //   }, [])

  //   return { data }
  // }

  // fetchData()

  // Trae el get Ticket

  // try {
  //   const fetchData = UseFidelizacionHook(GetTickets, ticketsParams)
  //   console.log('Data cargada', fetchData)
  // } catch (error) {
  //   console.error('data no cargada', error)
  // }



  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const ticketsData = await UseFidelizacionHook(GetTickets, ticketsParams)
  //       console.log('Data Cargada con exito!!')
  //       setticketsState(ticketsData.data)
  //     } catch (error) {
  //       console.error('Error fetching tickets data:', error)
  //     }
  //   }
  //   fetchData()

  // },[])

  // useEffect(() => {
  //   if (ticketsCardsRequest) {
  //     console.log(ticketsCardsRequest.ticketVendidosPorMes, 'ESTA ES LA DATA')
  //   }
  // }, [ticketsCardsRequest])

  const FiltersCall = async function (
    branch: string,
    mes: number,
    year: number,
    state: string,
    clients: number,
    terminal: string,
    ticketNumber: string,
    value: number,
    initSequence: number,
    endSequence: number,
    ncf: string,
    bill: string,
    filterCounter: number,
    rows: number,
    page: number
  ) {
    setticketsParams({
      clienteid: clients,
      empresaid: valor.empresaId,
      mes: mes,
      year: year,
      terminal: terminal,
      valor: value,
      secuencia_inicio: initSequence,
      secuencia_fin: endSequence,
      lugar_consumo: branch,
      numero_ticket: ticketNumber,
      status: state,
      ncf: ncf,
      factura: bill,
      rows: rows,
      page: page
    })

    // TicketsRequestAfterFilter = await GetTickets(ticketsParams)
    setfiltersCounter(filterCounter)
  }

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
      progress: ticketsCardsRequest.activeTicketsPorcentage,
      chipText: String(usDollarFormatter.format(ticketsCardsRequest.activeTicketsThisYear.total)),
      chipColor: 'success',
      title: TraduccionPages(params)?.Tickets.TicketsCards.ticketsActivos,
      subtitle: ''
    },
    {
      progress: ticketsCardsRequest.inactiveTicketsPorcentage,
      chipText: String(usDollarFormatter.format(ticketsCardsRequest.inactiveTicketsThisYear.total)),
      chipColor: 'success',
      progressColor: 'error',
      title: TraduccionPages(params)?.Tickets.TicketsCards.ticketsInactivos,
      subtitle: ''
    }
  ]

  const series: { data: number[] }[] = [{ data: [] }]
  let totalSales: number = 0

  ticketsCardsRequest.ticketVendidosPorMes.forEach(item => {
    series[0].data.push(item.total)
    totalSales = totalSales + item.total
  })

  // ticketsCardsRequest.ticketVendidosPorMes.forEach(item=>{

  // })

  const DatosFiltros = async () => {
    setPagination((prev) => ({
      ...prev,
      loading: true
    }))
    TicketsRequestAfterFilter = await GetTickets({ ...ticketsParams, page: pagination.page, rows: pagination.rows }).catch((e) => {
      setPagination((prev) => ({
        ...prev,
        loading: false
      }))
      console.error(e)
    })
    setticketsState(TicketsRequestAfterFilter)
  }

  return (
    <>
      <Grid container>
        <Grid container spacing={6} className='mb-4 step-1'>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <SalesOverview
              Total={String(ticketsCardsRequest.ticketsThisYear.count)}
              title={TraduccionPages(params)?.Tickets.TicketsCards.emitidosTitulo}
              title1v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosConsumidos}
              title2v={TraduccionPages(params)?.Tickets.TicketsCards.emitidosPendientes}
              SubStotal={String(ticketsCardsRequest.activeTicketsThisYear.count)}
              SubVtotal={String(ticketsCardsRequest.consumedTicketsThisYear.count)}
              porcertaje=''
              SubSporcertaje={String(ticketsCardsRequest.activeTicketsPorcentage) + '%'}
              SubVporcertaje={String(ticketsCardsRequest.consumedTicketsPorcentage) + '%'}
              valor={'10'}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4} lg={3}>
            <ChartsStatus data={data} title={TraduccionPages(params)?.Tickets.TicketsFiltro.titulo} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <DistributedBarChartOrder
              title={TraduccionPages(params)?.Tickets.TicketsCards.ventasTitulo}
              subheader=''
              Total={String(usDollarFormatter.format(totalSales))}
              Porcertanje='0'
              series={series}
              actionSelectedColor={theme.palette.action.selected}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <CardStatVertical
              title={TraduccionPages(params)?.Tickets.TicketsCards.totalTitulo}
              subtitle={TraduccionPages(params)?.Tickets.TicketsCards.totalSemana}
              stats={String(ticketsCardsRequest.newClient)}
              avatarColor='success'
              avatarIcon='tabler-users-group'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipText={String(usDollarFormatter.format(0))}
              chipColor='success'
              chipVariant='tonal'
            />
          </Grid>
        </Grid>

        <Grid item xs={12}>
          <TicketsMainTable tableData={ticketsState} FiltersCall={FiltersCall} DatosFiltros={DatosFiltros} ticketsParams={ticketsParams} />
        </Grid>
      </Grid>
    </>
  )
}
