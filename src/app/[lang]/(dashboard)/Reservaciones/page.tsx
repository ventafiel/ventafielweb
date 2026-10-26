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
import { readReservacionesSucursalContext } from '@/components/Reservaciones/Configuracion/Localidades/sucursalContext'

type ReservacionesApiRow = ReservacionesType & {
  zonaNombre?: string
  zona?: string
  mesaId?: number
  mesaNombre?: string
  precio?: number
  servicioPrecio?: number
  servicioNombre?: string
  servicioId?: number
  operarioId?: number
  operarioNombre?: string
  sucursalNombre?: string
  cantidadPersonas?: number
  disponibleNombre?: string | null
  startDate?: string | Date
  endDate?: string | Date
  title?: string
  description?: string
  allDay?: boolean | number | string
}

/**
 * Convierte fechas backend (ISO o "yyyy-MM-dd HH:mm") a Date válido para FullCalendar.
 * @param value Fecha cruda desde API.
 * @returns Instancia `Date` válida.
 */
const parseCalendarDate = (value: any) => {
  if (!value) return new Date()

  const raw = String(value).trim()

  const dateTimeMatch = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2})?$/
  )

  // Preserva la hora local de negocio y evita desfases por timezone al parsear fechas del backend.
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

  const direct = new Date(value)

  if (!Number.isNaN(direct.getTime())) return direct

  const normalized = String(value).replace(' ', 'T')
  const fallback = new Date(normalized)

  if (!Number.isNaN(fallback.getTime())) return fallback

  return new Date()
}

/**
 * Normaliza la bandera `allDay` para que eventos con hora concreta no se muestren a medianoche.
 */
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

/**
 * Lee y parsea un arreglo almacenado en localStorage.
 * @param key Clave de almacenamiento.
 * @returns Arreglo parseado o arreglo vacío cuando no existe/no es válido.
 */
const getStoredArray = (key: string) => {
  try {
    const raw = localStorage.getItem(key)

    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

/**
 * Resuelve la etiqueta usada por los filtros del calendario.
 * @param item Evento crudo devuelto por backend.
 * @param tipoNegocio Tipo de negocio activo.
 * @returns Nombre de calendario/servicio compatible con los checkboxes de filtro.
 */
const resolveCalendarLabel = (item: any, tipoNegocio: number) => {
  if (tipoNegocio === 0) {
    const rawEventType = item?.eventType

    if (typeof rawEventType === 'string' && Number.isNaN(Number(rawEventType))) {
      return rawEventType
    }

    const localidades = getStoredArray('Localidades')
    const candidateIds = [item?.eventType, item?.eventId, item?.EventTypeBool, item?.Articulo, item?.articulo]

    const normalizedIds = candidateIds
      .map((value: any) => Number(value))
      .filter((value: number) => Number.isFinite(value) && value > 0)

    const match = localidades.find((localidad: any) => normalizedIds.includes(Number(localidad?.ID)))

    if (match?.Nombre) return match.Nombre

    return String(rawEventType ?? '')
  }

  const servicios = getStoredArray('Servicios')
  const candidateIds = [item?.eventId, item?.EventTypeBool, item?.eventType, item?.Articulo, item?.articulo]

  const normalizedIds = candidateIds
    .map((value: any) => Number(value))
    .filter((value: number) => Number.isFinite(value) && value > 0)

  const match = servicios.find((servicio: any) => normalizedIds.includes(Number(servicio?.Id)))

  if (match?.Nombre) return match.Nombre

  return item?.eventType ?? item?.eventId ?? ''
}

/**
 * Normaliza la bandera de habilitación de backend para renderizar eventos.
 * @param item Evento crudo del backend.
 * @returns `true` cuando el evento debe mostrarse en calendario.
 */
const resolveIsEnabled = (item: any) => {
  const raw = item?.isEnable ?? item?.IsEnable

  if (typeof raw === 'boolean') return raw
  if (typeof raw === 'number') return raw === 1
  if (typeof raw === 'string') return raw.toLowerCase() === 'true' || raw === '1'

  return true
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

  /**
   * Hook de consulta para obtener el tipo de negocio habilitado para la empresa.
   */
  const TipoNegocio: any = UseFidelizacionHook(GetTipoNegocio, UserInfo.empresaId)

  const [Data, SetData] = useState([] as ReservacionesApiRow[])


  useEffect(() => {
    const negocioId = Number(TipoNegocio.data?.[0]?.NegocioId)
    const activeSucursalContext = readReservacionesSucursalContext()
    const activeSucursalId = Number(activeSucursalContext?.empresaId ?? 0)
    const shouldSkipSucursalFilter = Number.isFinite(negocioId) && negocioId === 2

    const requestParams = {
      empresaId: UserInfo.empresaId,
      TipoNegocio: Number.isFinite(negocioId) ? negocioId : 0,
      sucursalId: shouldSkipSucursalFilter
        ? undefined
        : Number.isFinite(activeSucursalId) && activeSucursalId > 0
          ? activeSucursalId
          : undefined
    }

    GetReservaciones(requestParams).then(resp => {
      SetData(...[resp])
    })
  }, [TipoNegocio.data, UserInfo.empresaId])

  const Datos: any = []
  const negocioId = Number(TipoNegocio.data?.[0]?.NegocioId)
  const safeTipoNegocio = Number.isFinite(negocioId) ? negocioId : 0
  const isServiciosProfesionales = safeTipoNegocio === 2

  /**
   * Nota de diseño:
   * Para `Servicios Profesionales` enriquecemos los eventos con campos de
   * servicio/operador/precio (ej. `servicioId`, `operarioId`, `servicioPrecio`) porque
   * estos campos son necesarios en el drawer de servicios y pueden venir en
   * distintas claves desde el backend. Este enriquecimiento se aplica sólo
   * cuando `isServiciosProfesionales === true` para no alterar el shape de
   * eventos de tipo `restaurante` (zonas/mesas) que usan campos distintos.
   */

//TODO:Calendario: este forEach trae lo datos del calendario de reservaciones

  Data?.forEach(row => {
    const x = row as any
    const startDate = parseCalendarDate(x.startDate)
    const endDate = parseCalendarDate(x.endDate)
    const usuarioId = Number(x.usuarioId ?? 0)

    Datos.push({
      id: x.id,
      url: '',
      title: x.title,
      description:x.description,
      usuarioId,
      sucursalId: Number(x.sucursalId ?? x.SucursalId ?? 0),
      zonaId: Number(x.zonaId ?? x.ZonaId ?? x.eventId ?? 0),
      zonaNombre: String(x.zonaNombre ?? x.ZonaNombre ?? x.zona ?? '').trim(),
      mesaId: Number(x.mesaId ?? x.MesaId ?? 0),
      mesaNombre: String(x.mesaNombre ?? x.MesaNombre ?? x.mesaNombre ?? '').trim(),
      precio: Number(x.precio ?? x.Precio ?? x.servicioPrecio ?? 0),
      ...(isServiciosProfesionales
        ? {
            servicioNombre: String(x.servicioNombre ?? x.ServicioNombre ?? '').trim() || undefined,
            servicioId: Number(x.servicioId ?? x.ServicioId ?? x.eventId ?? x.EventTypeBool ?? 0),
            operarioId: Number(x.operarioId ?? x.OperarioId ?? 0),
            operarioNombre: String(x.operarioNombre ?? x.OperarioNombre ?? '').trim() || undefined,
            servicioPrecio: Number(x.servicioPrecio ?? x.Precio ?? x.precio ?? 0)
          }
        : {}),
      start: startDate,
      end: endDate,
      allDay: resolveAllDay(x.allDay, startDate, endDate),
      extendedProps: {
        calendar: resolveCalendarLabel(x, safeTipoNegocio),
        usuarioId,
        sucursalId: Number(x.sucursalId ?? x.SucursalId ?? 0),
        zonaId: Number(x.zonaId ?? x.ZonaId ?? x.eventId ?? 0),
        zonaNombre: String(x.zonaNombre ?? x.ZonaNombre ?? x.zona ?? '').trim(),
        mesaId: Number(x.mesaId ?? x.MesaId ?? 0),
        mesaNombre: String(x.mesaNombre ?? x.MesaNombre ?? x.mesaNombre ?? '').trim(),
        precio: Number(x.precio ?? x.Precio ?? x.servicioPrecio ?? 0),
        ...(isServiciosProfesionales
          ? {
              servicioNombre: String(x.servicioNombre ?? x.ServicioNombre ?? '').trim() || undefined,
              servicioId: Number(x.servicioId ?? x.ServicioId ?? x.eventId ?? x.EventTypeBool ?? 0),
              operarioId: Number(x.operarioId ?? x.OperarioId ?? 0),
              operarioNombre: String(x.operarioNombre ?? x.OperarioNombre ?? '').trim() || undefined,
              servicioPrecio: Number(x.servicioPrecio ?? x.Precio ?? x.precio ?? 0)
            }
          : {})
      },
      articulo: x.articulo,
      eventId: x.eventId,
      isEnable: resolveIsEnabled(x)
    })
  })

  localStorage.setItem('Calendario', JSON.stringify(Datos))
  localStorage.setItem('TipoNegocio', JSON.stringify(safeTipoNegocio))


  const Validate = () => {


    const { loading, data } = TipoNegocio


    if (!loading && data.length > 0) {
      return <Card className='overflow-visible'>
        <AppFullCalendar className='app-calendar step-1'>
          <CalendarWrapper
            events={Datos != null ? (Datos as EventType) : ([] as any)}
            tipoNegocio={safeTipoNegocio}
          />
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
