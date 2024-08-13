'use client'

import { Grid /*, Card, CardContent*/ } from '@mui/material'
// import TablaVerificacionDeTickets from '@/components/Tickets/VerificacionDeTickets/TablaVerificacionDeTickets'
import { useEffect, useState } from 'react'
import { GetTicketsVerificacion } from '@/libs/Tickets/TicketsMain.js'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import TablaFiltroVerificacionDeTickets from '@/components/Tickets/VerificacionDeTickets/FiltroDeVerificacionDeTickets/TablaFiltroVerificacionDeTickets'
import FiltroVerificacionDeTickets from '@/components/Tickets/VerificacionDeTickets/FiltroDeVerificacionDeTickets/FiltroVerificacionDeTickets'

// import fil from '@components/Tickets/VerificacionDeTickets/FiltroDeVerificacionDeTickets/FiltroVertificacionDeTicketsType'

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

const TicketsRequestAfterFilter: TicketsSchema[] = []

export default function Verificacion_de_Tickets() {
  const [filtersCounter, setfiltersCounter] = useState(0)
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [listtickets, setlisttickets] = useState<string>('')

  const [ticketsParams, setticketsParams] = useState<any>({
    empresaid: valor.empresaId,
    tickets: ['string']
  })

  const [ticketsState, setticketsState] = useState<TicketsSchema[]>([])

  //const [ticketsCardsState, setticketsCardsState] = useState<ticketsCardsDataSchema>()

  // lamada a data de tickets
  const tickets: any = UseFidelizacionHook(GetTicketsVerificacion, ticketsParams)

  //const ticketsCardsRequest: any = UseFidelizacionHook(GetTicketsCards, 293)
  //const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  const FiltersCall = async function (
    branch: string,
    state: string,
    clients: number,
    terminal: string,
    ticketNumber: string,
    value: number,
    initSequence: number,
    endSequence: number,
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

    // TicketsRequestAfterFilter = await GetTickets(ticketsParams)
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

  const TicketsAValidar = (tickets: string) => {
    const numberString = tickets

    const cleanNumberString = numberString.replace(/,/g, '')

    // 100017599225
    for (let i = 0; i < cleanNumberString.length; i += 12) {
      console.log(cleanNumberString.slice(i, i + 12))
    }

    setlisttickets(tickets)

    // listtickets.split()
    console.log(listtickets)
  }

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          {/* <FiltroVerificacionDeTickets></FiltroVerificacionDeTickets> */}
          <FiltroVerificacionDeTickets TicketsAValidar={TicketsAValidar} />

          {/* <TablaVerificacionDeTickets tableData={ticketsState} FiltersCall={FiltersCall}  /> */}
        </Grid>
        <Grid item xs={12}>
          <TablaFiltroVerificacionDeTickets tableData={[{}]} />
        </Grid>
      </Grid>
    </>
  )
}
