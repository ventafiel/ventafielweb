'use client'

import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'

// import ChartsStatus from '@/components/Tickets/'

import { useEffect, useState } from 'react'
import { GetClientes, GetClientesCards } from '@/libs/Tickets/TicketsMain.js'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import LineAreaDailySalesChart from '@/components/Tickets/LineAreaDailySalesChart'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'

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
interface props {
  isTickets: boolean
}

export default function ChartPagesListClient({ isTickets }: props) {
  const params = useParams()
  const theme = useTheme()

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params2 = {
    empresaid: valor.empresaId
  }

  const [series, setSeries] = useState<SeriesData[] | undefined>(undefined)
  const [cxc, setCxc] = useState(0)
  const [percentageCxC, setPercentageCxC] = useState('');
  const [totalDisponible, setTotalDisponible] = useState('');
  const [totalPrepago, setTPrepago] = useState('');
  const [totalCredito, setTCredito] = useState('');
  const [totalLimiteC, setTotalLimiteC] = useState(0);
  const [totalClientes, setTotalClientes] = useState(0);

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
      setCxc(resp.totalCxc)

      //Aplicar lógica correspondiente al porcentaje de cuentas por cobrar y eliminar la actual
      //setPercentageCxC()

      if (resp.totalCxc >= 1000000) {
        setPercentageCxC(`${(resp.totalCxc / 1000000).toFixed(0)}%`)

      } else if (resp.totalCxc >= 1000) {
        setPercentageCxC(`${(resp.totalCxc / 1000).toFixed(0)}%`);
      }

      setTCredito(`${resp.totalCredito}`)
      setTPrepago(`${resp.totalPrepago}`)
      setTotalDisponible(`${resp.totalDisponible}`)
      setTotalLimiteC(resp.totalLimiteCredito)
      setTotalClientes(resp.total)
    })
  }, [])

  useEffect(() => {
    console.log(ticketsCardsRequest.ticketsActivosPorMes.map(items => items.count))
    const series: { data: number[] }[] = [{ data: ticketsCardsRequest.ticketsActivosPorMes.map(items => items.count) }]

    setSeries(series)
  }, [ticketsCardsRequest])

  const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

  const traduccionParams = useParams();

  function formatNumber(num: number): string {

    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(0)}M`

    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}K`

    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(0)}B`
    } else {
      return String(num)
    }
  }

  function getPercentage(firstNumber: number, secondNumber: number): { firstNumber: number, secondNumber: number, higher: number } {
    const div = firstNumber + secondNumber;

    firstNumber = ((firstNumber) / div) * 100
    firstNumber = Math.round(firstNumber * 10) / 10

    secondNumber = ((secondNumber) / div) * 100
    secondNumber = Math.round(secondNumber * 10) / 10

    const higher = (firstNumber >= secondNumber) ? firstNumber : secondNumber

    return { firstNumber, secondNumber, higher }
  }

  return (
    <>
      {/* <Grid container spacing={6}> */}
      <Grid item xs={12} sm={6} md={4}>
        <SalesOverview
          Total={
            (isTickets) ?
              String(ticketsCardsRequest.totalTickets)
              :
              `$${formatNumber(Number(totalDisponible))}`
          }
          title={
            (isTickets) ?
              TraduccionPages(params)?.Tickets.TicketsCards.ClienteTitulo
              :
              'Total Disponible'

          }
          title1v={
            (isTickets) ?
              TraduccionPages(params)?.Tickets.TicketsCards.emitidosConsumidos
              :
              'Disponible Prepago'
          }
          title2v={
            (isTickets) ?
              TraduccionPages(params)?.Tickets.TicketsCards.emitidosConsumidos
              :
              'Disponible Credito'

          }

          //letras pequenas
          SubStotal={

            //area derecha
            (isTickets) ?
              String(ticketsCardsRequest.ticketsActivos)
              :
              formatNumber(Number(totalCredito))


          }
          SubVtotal={

            //area izquierda
            (isTickets) ?
              String(ticketsCardsRequest.ticketsInactivos)
              :
              formatNumber(Number(totalPrepago))

          }

          //Porcentajes
          porcertaje=''
          SubSporcertaje={

            //area derecha
            (isTickets) ?
              String(ticketsCardsRequest.ticketsActivosPorcentaje.toFixed(2)) + '%'
              :
              `${getPercentage(Number(totalCredito), Number(totalPrepago)).firstNumber}%`
          }
          SubVporcertaje={

            //area izquierdaa
            (isTickets) ?
              String(ticketsCardsRequest.ticketsInactivosPorcentaje.toFixed(2)) + '%'
              :
              `${getPercentage(Number(totalPrepago), Number(totalCredito)).firstNumber}%`

          }
          valor={getPercentage(Number(totalCredito), Number(totalDisponible)).higher}
        />
      </Grid>


      <Grid item xs={12} sm={6} md={4} lg={2}>
        <CardStatVertical
          title={
            (isTickets) ?
              TraduccionPages(traduccionParams).FidelizacionSubmenu.ClientesMenu.chartCantidadClientes.titulo
              : 'Total Cuentas por Cobrar'
          }
          subtitle={
            (isTickets) ?
              TraduccionPages(traduccionParams).FidelizacionSubmenu.ClientesMenu.chartCantidadClientes.Subtitulo
              : 'Last week'

          }
          stats={
            (isTickets) ?
              'adsfa'
              :
              formatNumber(Number(cxc))
          }
          avatarColor='success'
          avatarIcon='tabler-currency-dollar'
          avatarSkin='light'
          avatarSize={44}
          avatarIconSize={28}
          chipText={
            (isTickets) ?
              '008'
              :
              percentageCxC
          }
          chipColor='success'
          chipVariant='tonal'
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={2}>
        <LineAreaYearlySalesChart
          title={
            (isTickets) ?
              'Puntos Emitidos'
              :
              'Límite de Crédito'
          }
          subheader={
            (isTickets) ?
              'Ultimo Mes'
              :
              'Total sales this month'
          }
          Total={
            (isTickets) ?
              '150'
              :
              `$${formatNumber(totalLimiteC)}`
          }
          series={seriesData}
          height='300px'
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <LineAreaDailySalesChart
          series={series!}
          avatarIcon='tabler-users'
          title={
            (isTickets) ?
              TraduccionPages(traduccionParams).Tickets.TicketsCards.ticketsActivos
              :
              'Total de Clientes'
          }
          avatarColor={theme.palette.Slider.primaryTrack}
          Porcertanje={
            (isTickets) ?
              `${80}%`
              :
              formatNumber(totalClientes)
          }
          coloricon='primary'
        ></LineAreaDailySalesChart>
      </Grid>
      {/* </Grid> */}
    </>
  )
}
