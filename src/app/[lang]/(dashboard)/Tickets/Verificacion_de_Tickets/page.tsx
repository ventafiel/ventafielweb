'use client'

import { Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import { GetTicketsVerificacion } from '@/libs/Tickets/TicketsMain.js'

import TablaFiltroVerificacionDeTickets from '@/components/Tickets/VerificacionDeTickets/FiltroDeVerificacionDeTickets/TablaFiltroVerificacionDeTickets'
import FiltroVerificacionDeTickets from '@/components/Tickets/VerificacionDeTickets/FiltroDeVerificacionDeTickets/FiltroVerificacionDeTickets'
import { useTour } from '@reactour/tour'

export default function Verificacion_de_Tickets() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(7)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const [dataTickets, setDataTickets] = useState<any>([])

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [ticketsParams, setticketsParams] = useState<any>({
    empresaid: valor.empresaId,
    tickets: []
  })

  const TicketsAValidar = (tickets: string) => {
    const numberString = tickets

    const cleanNumberString = numberString.replace(/,/g, '')

    for (let i = 0; i < cleanNumberString.length; i += 12) {
      setticketsParams((prevState: any) => ({
        ...prevState,
        tickets: [...prevState.tickets, cleanNumberString.slice(i, i + 12)]
      }))
    }
  }

  useEffect(() => {
    GetTicketsVerificacion(ticketsParams).then(respo => {
      setDataTickets(respo)
    })

    console.log(dataTickets)
  }, [ticketsParams])

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <FiltroVerificacionDeTickets TicketsAValidar={TicketsAValidar} />
        </Grid>
        <Grid item xs={12}>
          <TablaFiltroVerificacionDeTickets tableData={dataTickets} />
        </Grid>
      </Grid>
    </>
  )
}
