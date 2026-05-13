'use client'

import Card from '@mui/material/Card'

// Component Imports
import CalendarWrapper from '@components/Reservaciones/Calendario/CalendarWrapper'

// Styled Component Imports
import AppFullCalendar from '@/libs/styles/AppFullCalendar'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetReservaciones } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { useEffect, useMemo, useState } from 'react'
import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'
import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'

/**
 * Convierte fechas backend al formato local esperado por el calendario sin aplicar desplazamientos por timezone.
 */
const parseCalendarDate = (value: any) => {
  if (!value) return new Date()

  const raw = String(value).trim()

  const dateTimeMatch = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2})?$/
  )

  if (dateTimeMatch) {
    const [, year, month, day, hour = '0', minute = '0', second = '0'] = dateTimeMatch

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
      0
    )
  }

  const parsed = new Date(value)

  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

const resolveAllDay = (rawAllDay: any, start: Date, end: Date) => {
  const normalizedAllDay =
    rawAllDay === true ||
    rawAllDay === 1 ||
    rawAllDay === '1' ||
    String(rawAllDay).toLowerCase() === 'true'

  if (!normalizedAllDay) return false

  const hasSpecificTime =
    start.getHours() !== 0 ||
    start.getMinutes() !== 0 ||
    start.getSeconds() !== 0 ||
    end.getHours() !== 0 ||
    end.getMinutes() !== 0 ||
    end.getSeconds() !== 0

  return !hasSpecificTime
}


function Calendario() {

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest:any = UseFidelizacionHook(GetReservaciones, UserInfo.empresaId)

  const [Data, SetData] = useState([] as ReservacionesType [])

  useEffect(()=> {
    SetData(...[DataRequest.data])
  }, [DataRequest.data])

  const Datos: any = useMemo(() => {
    return Data.map(x => {
      const startDate = parseCalendarDate(x.startDate)
      const endDate = parseCalendarDate(x.endDate)

      return {
        id: x.id,
        url: '',
        title: x.title,
        description: x.description,
        sucursalId: Number(x.sucursalId ?? x.SucursalId ?? 0),
        start: startDate,
        end: endDate,
        allDay: resolveAllDay(x.allDay, startDate, endDate),
        extendedProps: {
          calendar: x.eventType,
          description: x.description,
          articulo: x.articulo,
          eventId: x.eventId,
          sucursalId: Number(x.sucursalId ?? x.SucursalId ?? 0),
          isEnable: x.isEnable
        },
        articulo: x.articulo,
        eventId: x.eventId,
        isEnable: x.isEnable
      }
    })
  }, [Data])

  useEffect(() => {
    // Mantiene la copia local sincronizada solo cuando cambia la data remota.
    localStorage.setItem('Calendario', JSON.stringify(Datos))
  }, [Datos])

  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar'>
        <CalendarWrapper events={Datos != null ? Datos as EventType : [] as any} />
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
