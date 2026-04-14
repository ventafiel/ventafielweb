'use client'

import Card from '@mui/material/Card'

// Component Imports
import CalendarWrapper from '@components/Reservaciones/Calendario/CalendarWrapper'

// Styled Component Imports
import AppFullCalendar from '@/libs/styles/AppFullCalendar'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetReservaciones, GetTipoNegocio } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { useEffect, useState } from 'react'

import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'

import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'
import { useTour } from '@reactour/tour'
import ConfiguracionTipoNegocio from '@/components/Reservaciones/AddTipoNegocio/ConfiguracionTipoNegocio'

function Calendario() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  const params = {
    empresaId: UserInfo.empresaId,
    TipoNegocio: 0
  }

  const TipoNegocio: any = UseFidelizacionHook(GetTipoNegocio, UserInfo.empresaId)

  const [Data, SetData] = useState([] as ReservacionesType[])


  useEffect(() => {
    const negocioId = Number(TipoNegocio.data?.[0]?.NegocioId)

    params.TipoNegocio = Number.isFinite(negocioId) ? negocioId : 0
    GetReservaciones(params).then(resp => {
      SetData(...[resp])
    })
  }, [TipoNegocio.data])

  const Datos: any = []

//TODO:Calendario: este forEach trae lo datos del calendario de reservaciones

  Data?.forEach(x => {
    Datos.push({
      id: x.id,
      url: '',
      title: x.title,
      description:x.description,
      start: new Date(x.startDate),
      end: new Date(x.endDate),
      allDay: x.allDay,
      extendedProps: {
        calendar: x.eventType
      },
      articulo: x.articulo,
      eventId: x.eventId,
      isEnable: x.isEnable
    })
  })

  const negocioId = Number(TipoNegocio.data?.[0]?.NegocioId)
  const safeTipoNegocio = Number.isFinite(negocioId) ? negocioId : 0

  localStorage.setItem('Calendario', JSON.stringify(Datos))
  localStorage.setItem('TipoNegocio', JSON.stringify(safeTipoNegocio))


  const Validate = () => {


    const { loading, data } = TipoNegocio


    if (!loading && data.length > 0) {
      return <Card className='overflow-visible'>
        <AppFullCalendar className='app-calendar step-1'>
          <CalendarWrapper events={Datos != null ? (Datos as EventType) : ([] as any)} />
        </AppFullCalendar>
      </Card>
    }

    if (!loading && data.length == 0) {
      return <ConfiguracionTipoNegocio />
    }


  }

  return (
    <div>

      {Validate()}

    </div>
  )
}

export default Calendario
