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

type TipoNegocioType = {
  reservas?: {
    Id: number
    EmpresaId: number
    NegocioId: number
  }[]
}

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

  const DataRequest: any = UseFidelizacionHook(GetReservaciones, UserInfo.empresaId)

  const TipoNegocio: any = UseFidelizacionHook(GetTipoNegocio, UserInfo.empresaId)

  const [Data, SetData] = useState([] as ReservacionesType[])

  const [TipoNegocioData, SetTipoNegocioData] = useState([] as TipoNegocioType)

  useEffect(() => {
    SetData(...[DataRequest.data])
    SetTipoNegocioData(...[TipoNegocio.data])
  }, [DataRequest.data])

  const Datos: any = []

  Data?.forEach(x => {
    Datos.push({
      id: x.id,
      url: '',
      title: x.title,
      start: new Date(x.startDate),
      end: new Date(x.endDate),
      allDay: x.allDay,
      extendedProps: {
        calendar: x.eventType
      },
      articulo: x.articulo,
      eventId: x.eventId
    })
  })

  localStorage.setItem('Calendario', JSON.stringify(Datos))
  localStorage.setItem('TipoNegocio', JSON.stringify(Number(TipoNegocioData.reservas?.map(x => x.NegocioId))))

  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar step-1'>
        <CalendarWrapper events={Datos != null ? (Datos as EventType) : ([] as any)} />
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
