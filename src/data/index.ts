'use client'

import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'

  const values: EventType [] = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem("Calendario")!) : []

  const Datos:any = []

  //TODO: Calendario: ESTE forEach Treae la variable para mostrar lo Datos del calendario

  values?.forEach((x)=> {
    Datos.push({
      id: x.id,
      url: '',
      title: x.title,
      description:x.description,
      start: new Date(x.start),
      end: new Date(x.end),
      allDay: x.allDay,
      extendedProps: {
        calendar: x.extendedProps.calendar
      },
      articulo: x.articulo,
      eventId:x.eventId,
      isEnable:x.isEnable
    })
  })

export const events: EventType[] = Datos

