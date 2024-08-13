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

// async function fetchEvents() {
//   //   // Vars
//   const res = await fetch(`${process.env.API_URL}/apps/calendar-events`)

//   if (!res.ok) {
//     throw new Error('Failed to fetch data')
//   }

//   return res.json()
//   return res.json()
//   return res.json()
// }

function Calendario() {

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest:any = UseFidelizacionHook(GetReservaciones, UserInfo.empresaId)

  const [Data, SetData] = useState([] as ReservacionesType [])

  useEffect(()=> {
    SetData(...[DataRequest.data])
  }, [DataRequest.data])

  const Datos:any = []

  Data.forEach((x)=> {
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
      eventId:x.eventId
    })
  })

  localStorage.setItem("Calendario", JSON.stringify(Datos))

  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar'>
        <CalendarWrapper events={Datos != null ? Datos as EventType : [] as any} />
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
