'use client'

import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'

  const values: EventType [] = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem("Calendario")!) : []

  const Datos:any = []

  values?.forEach((x)=> {
    Datos.push({
      id: x.id,
      url: '',
      title: x.title,
      start: new Date(x.start),
      end: new Date(x.end),
      allDay: x.allDay,
      extendedProps: {
        calendar: x.extendedProps.calendar
      },
      articulo: x.articulo,
      eventId:x.eventId,
    })
  })

export const events: EventType[] = Datos

