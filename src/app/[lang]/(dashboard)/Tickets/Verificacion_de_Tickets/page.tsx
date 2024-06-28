'use client'

import { Grid /*, Card, CardContent*/ } from '@mui/material'
import type { ThemeColor } from '@core/types'
import TablaVerificacionDeTickets from '@/components/Tickets/VerificacionDeTickets/TablaVerificacionDeTickets'
import { useEffect, useState } from 'react'
import { GetTickets /*, GetTicketsCards */ } from '@/libs/Tickets/TicketsMain.js'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import TablaFiltroVerificacionDeTickets from '@/components/Tickets/VerificacionDeTickets/FiltroDeVerificacionDeTickets/TablaFiltroVerificacionDeTickets'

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

export default function Verificacion_de_Tickets() {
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
  //const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  const FiltersCall = async function (
    branch: string,
    //initDate: Date,
    //endDate: Date,
    state: string,
    clients: number,
    terminal: string,
    ticketNumber: string,
    value: number,
    initSequence: number,
    endSequence: number,
    //ncf: string,
    //bill: string,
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
      title: 'Tickets Activos',
      subtitle: '1.2k new subscriber'
    },
    {
      progress: 65,
      chipText: '+38k',
      chipColor: 'success',
      progressColor: 'error',
      title: 'Tickets Inactivos',
      subtitle: '2.4k new orders'
    }
  ]

  const verificacionTickets: any[] = [
    {
      numero: 1,
      secuencia: 123,
      valor: 100.5,
      status: 'Aprobado',
      nombre: 'Juan Pérez',
      fecha_emision: '2023-05-10',
      fecha_consumo: '2023-05-15',
      producto_consumo: 'Gasolina',
      cantidad_consumo: '30 litros',
      usuario_consumo: 'usuario1',
      estacion: 'Estación A',
      usuario_verificado: 'verificador1',
      fecha_verificado: '2023-05-16',
      ncf_verificado: 'ABC123456789'
    },
    {
      numero: 2,
      secuencia: 456,
      valor: 75.25,
      status: 'Pendiente',
      nombre: 'María Rodríguez',
      fecha_emision: '2023-06-02',
      fecha_consumo: '2023-06-05',
      producto_consumo: 'Diesel',
      cantidad_consumo: '20 litros',
      usuario_consumo: 'usuario2',
      estacion: 'Estación B',
      usuario_verificado: '',
      fecha_verificado: '',
      ncf_verificado: ''
    },
    {
      numero: 3,
      secuencia: 789,
      valor: 200.0,
      status: 'Rechazado',
      nombre: 'Luis Gómez',
      fecha_emision: '2023-06-12',
      fecha_consumo: '2023-06-13',
      producto_consumo: 'Aceite',
      cantidad_consumo: '5 litros',
      usuario_consumo: 'usuario3',
      estacion: 'Estación C',
      usuario_verificado: 'verificador2',
      fecha_verificado: '2023-06-14',
      ncf_verificado: 'DEF987654321'
    }
  ]

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <TablaVerificacionDeTickets tableData={ticketsState} FiltersCall={FiltersCall} />
        </Grid>
        <Grid item xs={12}>
          <TablaFiltroVerificacionDeTickets tableData={verificacionTickets} />
        </Grid>
      </Grid>
    </>
  )
}
