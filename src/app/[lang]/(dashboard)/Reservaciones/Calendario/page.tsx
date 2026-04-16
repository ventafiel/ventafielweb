'use client'

import Card from '@mui/material/Card'

// Component Imports
import CalendarWrapper from '@components/Reservaciones/Calendario/CalendarWrapper'

// Styled Component Imports
import AppFullCalendar from '@/libs/styles/AppFullCalendar'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetReservaciones } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { useEffect, useState } from 'react'
import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'
import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'


function Calendario() {

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest:any = UseFidelizacionHook(GetReservaciones, UserInfo.empresaId)

  const [Data, SetData] = useState([] as ReservacionesType [])

  useEffect(()=> {
    SetData(...[DataRequest.data])
  }, [DataRequest.data])

  const Datos:any = []

  // Normaliza la respuesta inicial al formato esperado por CalendarWrapper.
  Data.forEach((x)=> {
    Datos.push({
      id: x.id,
      url: '',
      title: x.title,
      description: x.description,
      start: x.startDate ? new Date(x.startDate) : new Date(),
      end: x.endDate ? new Date(x.endDate) : new Date(),
      allDay: x.allDay,
      extendedProps: {
        calendar: x.eventType,
        description: x.description,
        articulo: x.articulo,
        eventId: x.eventId,
        isEnable: x.isEnable
      },
      articulo: x.articulo,
      eventId: x.eventId,
      isEnable: x.isEnable
    })
  })

  useEffect(() => {
    // Mantiene la copia local sincronizada solo cuando cambia la data remota.
    localStorage.setItem('Calendario', JSON.stringify(Datos))
  }, [Data])

  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar'>
        <CalendarWrapper events={Datos != null ? Datos as EventType : [] as any} />
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
