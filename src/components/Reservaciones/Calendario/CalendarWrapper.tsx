'use client'

// React Imports
import { useCallback, useEffect, useReducer, useRef, useState } from 'react'

// MUI Imports
import { useMediaQuery } from '@mui/material'
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { AddEventType, CalendarType, EventType } from '@/types/apps/Reservaciones/calendarTypes'

// Reducer Imports
import calendarReducer from '@reducers/calendarReducer'

// View Imports
import Calendar from '@/components/Reservaciones/Calendario/Calendar'
import SidebarLeft from '@/components/Reservaciones/Calendario/SidebarLeft'
import AddEventSidebar from '@/components/Reservaciones/Calendario/AddEventSidebar'
import AddEventSidebarServicios from './AddEventSidebarServicios'
import AddEventSidebarEmpresa from './AddEventSidebarEmpresa'
import AddHoliday from './AddHoliday'
import { GetReservaciones } from '@/libs/ReservacionesApi/ReservacionesRequest'

interface AppCalendarProps {
  events: EventType[]
}

// CalendarColors Object
const calendarsColor: any = {
  Privado: 'error',
  Business: 'primary',
  Family: 'warning',
  Holiday: 'success',
  ETC: 'info'
}

/**
 * Convierte fechas backend (ISO o "yyyy-MM-dd HH:mm") a Date válido para FullCalendar.
 */
const parseCalendarDate = (value: any) => {
  if (!value) return new Date()

  const raw = String(value).trim()

  const dateTimeMatch = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2})?$/
  )

  // Preserva la hora "de pared" que maneja el negocio y evita desfases por zona horaria del navegador.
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
 * Normaliza la bandera `allDay` para evitar eventos con hora exacta renderizados como 12:00 AM.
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

  // Si viene con hora específica, no debe comportarse como allDay en FullCalendar.
  if (hasSpecificTime) return false

  return true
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

/**
 * Obtiene el id funcional del recurso asociado a la reservación.
 * @param item Evento crudo del backend.
 * @returns Id numérico válido de servicio/mesa/operador, o 0 si no hay dato usable.
 */
const resolveEventId = (item: any) => {
  const candidates = [item?.eventId, item?.EventTypeBool, item?.Articulo, item?.articulo, item?.eventType]

  for (const value of candidates) {
    const parsed = Number(value)

    if (Number.isFinite(parsed) && parsed > 0) return parsed
  }

  return 0
}

/**
 * Resuelve el usuario asociado a la reservación devuelta por backend.
 * @param item Evento crudo del backend.
 * @returns Id numérico del usuario de la app o 0 si no viene en la respuesta.
 */
const resolveUsuarioId = (item: any) => {
  const candidates = [item?.usuarioid, item?.usuarioId, item?.UsuarioId]

  for (const value of candidates) {
    const parsed = Number(value)

    if (Number.isFinite(parsed) && parsed > 0) return parsed
  }

  return 0
}

/**
 * Contenedor del calendario de reservaciones.
 * Administra el estado del calendario, los handlers de selección, los filtros y el refresco de eventos.
 */
const AppCalendar = ({ events }: AppCalendarProps) => {
  // States
  const [calendarApi, setCalendarApi] = useState<null | any>(null)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState<boolean>(false)
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState<boolean>(false)
  const [addEventHolidayOpen, setaddEventHolidayOpen] = useState<boolean>(false)
  const hasHydratedInitialEventsRef = useRef(false)


  // Vars
  const initialState: CalendarType = {
    // allEvents conserva el dataset completo y evita depender de localStorage al filtrar.
    allEvents: events,
    events: events,
    selectedEvent: null,
    selectedCalendars: []
  }

  // Hooks
  const [calendars, dispatch] = useReducer(calendarReducer, initialState)
  const mdAbove = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'))

  const handleLeftSidebarToggle = useCallback(() => {
    setLeftSidebarOpen(prev => !prev)
  }, [])

  const handleLeftSidebarHoliday = useCallback(() => {
    setaddEventHolidayOpen(prev => !prev)
  }, [])


  const TipoNegocio = JSON.parse(localStorage.getItem('TipoNegocio')!)

  const handleAddEventSidebarToggle = useCallback(() => {
    setAddEventSidebarOpen(prev => !prev)
  }, [])

  /**
   * Vuelve a consultar las reservaciones en el backend y actualiza el estado local del calendario.
   * Se usa después de crear, editar o eliminar para evitar recargar toda la página.
   */
  const refreshCalendarEvents = useCallback(async () => {
    try {
      const storedUser = localStorage.getItem('Values')

      if (!storedUser) return

      const userInfo = JSON.parse(storedUser)
      const tipoNegocio = Number(JSON.parse(localStorage.getItem('TipoNegocio') ?? '0'))

      const response = await GetReservaciones({
        empresaId: userInfo.empresaId,
        TipoNegocio: Number.isFinite(tipoNegocio) ? tipoNegocio : 0
      })

      const reservaciones = Array.isArray(response) ? response : []

      // Normaliza la respuesta del backend al formato que consume FullCalendar y el drawer.
      const mappedEvents: EventType[] = reservaciones.map((x: any) => {
        const startDate = parseCalendarDate(x.startDate)
        const endDate = parseCalendarDate(x.endDate)

        return ({
        // Resolve service/operator identifier once to keep event fields consistent across drawers.

        ...(() => {
          const resolvedEventId = resolveEventId(x)
          const resolvedUsuarioId = resolveUsuarioId(x)

          return {
        id: x.id,
        url: '',
        title: x.title,
        description: x.description,
        usuarioId: resolvedUsuarioId,
        sucursalId: Number(x.sucursalId ?? x.SucursalId ?? 0),
        zonaId: Number(x.zonaId ?? x.ZonaId ?? resolvedEventId ?? 0),
        start: startDate,
        end: endDate,
        allDay: resolveAllDay(x.allDay, startDate, endDate),
        extendedProps: {
          calendar: resolveCalendarLabel(x, tipoNegocio),
          description: x.description,
          articulo: Number(x.articulo ?? resolvedEventId ?? 0),
          eventId: resolvedEventId,
          sucursalId: Number(x.sucursalId ?? x.SucursalId ?? 0),
          zonaId: Number(x.zonaId ?? x.ZonaId ?? resolvedEventId ?? 0),
          usuarioId: resolvedUsuarioId,
          isEnable: resolveIsEnabled(x)
        },
        articulo: Number(x.articulo ?? resolvedEventId ?? 0),
        eventId: resolvedEventId,
        isEnable: resolveIsEnabled(x)
          }
        })()
      })
      })

      localStorage.setItem('Calendario', JSON.stringify(mappedEvents))

      // El reducer sincroniza allEvents + events visibles según filtros actuales.
      dispatch({ type: 'replace_events', events: mappedEvents })
    } catch (error) {
      console.error('No se pudo refrescar el calendario', error)
    }
  }, [])

  useEffect(() => {
    // Solo se hidrata desde props externas una vez para no pisar cambios de filtros/refresh local.
    if (!hasHydratedInitialEventsRef.current && events.length > 0) {
      dispatch({ type: 'replace_events', events })
      hasHydratedInitialEventsRef.current = true
    }
  }, [events])

  /**
   * Handler heredado para agregar eventos usado por la ruta de demo de FullCalendar.
   */
  const handleAddEvent = async (event: AddEventType) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/apps/calendar-events`, {
      method: 'POST',
      body: JSON.stringify(event)
    })
      .then(res => res.json())
      .then(data => {
        dispatch({ type: 'added', event: data.event })
      })
  }

  /**
   * Handler heredado para actualizar eventos usado por la ruta de demo de FullCalendar.
   */
  const handleUpdateEvent = async (event: EventType) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/apps/calendar-events`, {
      method: 'PUT',
      body: JSON.stringify(event),
      headers: {
        'Content-Type': 'application/json'
      }
    })
      .then(res => res.json())
      .then(() => {
        dispatch({ type: 'updated', event })
      })
  }

  /**
   * Handler heredado para eliminar eventos usado por la ruta de demo de FullCalendar.
   */
  const handleDeleteEvent = async (eventId: EventType['id']) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/apps/calendar-events`, {
      method: 'DELETE',
      body: JSON.stringify({ id: eventId }),
      headers: {
        'Content-Type': 'application/json'
      }
    })
      .then(res => res.json())
      .then(() => {
        dispatch({ type: 'deleted', eventId })
      })
  }

  /**
   * Normaliza el evento seleccionado antes de enviarlo al sidebar activo.
   */
  const handleSelectEvent = useCallback((event: EventType | null) => {
    if (!event) {
      dispatch({ type: 'selected_event', event: null as unknown as EventType })

      return
    }

    const fullCalendarEvent = event as any
    const eventId = Number(fullCalendarEvent?.id ?? fullCalendarEvent?._def?.publicId ?? 0)

    // Prioriza el evento en memoria para evitar abrir datos antiguos desde localStorage.
    const currentEvent = calendars.events.find(item => Number(item.id) === eventId)

    // Reconstruye el evento con los campos que esperan los drawers de edición.
    const normalizedEvent: EventType = {
      id: Number(currentEvent?.id ?? eventId),
      url: currentEvent?.url ?? fullCalendarEvent?.url ?? '',
      title: currentEvent?.title ?? fullCalendarEvent?.title ?? fullCalendarEvent?._def?.title ?? '',
      description:
        currentEvent?.description ??
        fullCalendarEvent?.extendedProps?.description ??
        fullCalendarEvent?.description ??
        '',
      start: currentEvent?.start ?? fullCalendarEvent?.start ?? '',
      end: currentEvent?.end ?? fullCalendarEvent?.end ?? fullCalendarEvent?.start ?? '',
      allDay: Boolean(currentEvent?.allDay ?? fullCalendarEvent?.allDay),
      sucursalId: Number(
        currentEvent?.sucursalId ??
        fullCalendarEvent?.extendedProps?.sucursalId ??
        fullCalendarEvent?.sucursalId ??
        0
      ),
      articulo: Number(currentEvent?.articulo ?? fullCalendarEvent?.extendedProps?.articulo ?? fullCalendarEvent?.articulo ?? 0),
      eventId: resolveEventId({
        eventId: currentEvent?.eventId,
        EventTypeBool: fullCalendarEvent?.extendedProps?.eventId,
        Articulo: currentEvent?.articulo,
        articulo: fullCalendarEvent?.extendedProps?.articulo ?? fullCalendarEvent?.articulo,
        eventType: fullCalendarEvent?.extendedProps?.calendar
      }),
      isEnable: currentEvent?.isEnable ?? fullCalendarEvent?.extendedProps?.isEnable ?? fullCalendarEvent?.isEnable ?? true,
      extendedProps: {
        calendar: currentEvent?.extendedProps?.calendar ?? fullCalendarEvent?.extendedProps?.calendar ?? '',
        guests: currentEvent?.extendedProps?.guests ?? fullCalendarEvent?.extendedProps?.guests ?? [],
        description:
          currentEvent?.extendedProps?.description ??
          fullCalendarEvent?.extendedProps?.description ??
          '',
        sucursalId: Number(
          currentEvent?.extendedProps?.sucursalId ??
          currentEvent?.sucursalId ??
          fullCalendarEvent?.extendedProps?.sucursalId ??
          fullCalendarEvent?.sucursalId ??
          0
        )
      }
    }

    const eventsFromStorage: Array<any> =
      typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('Calendario') ?? '[]') : []

    const selectedById =
      normalizedEvent.id > 0 ? eventsFromStorage.find(x => Number(x.id) === Number(normalizedEvent.id)) : null

    dispatch({ type: 'selected_event', event: (currentEvent ?? selectedById ?? normalizedEvent) as EventType })
  }, [calendars.events])

  /**
   * Filtra el calendario por operador cuando el modo de reservación lo requiere.
   */
  const handlerFilterOperador = useCallback((Operador: number) => {
    dispatch({ type: 'selected_Operador', Operador })
  }, [])

  /**
   * Alterna la visibilidad de una categoría de calendario en los filtros del sidebar.
   */
  const handleCalendarsUpdate = useCallback((calendar: String) => {
    dispatch({ type: 'selected_calendars', calendar })
  }, [])


  /**
   * Selecciona o limpia todos los filtros del calendario de una sola vez.
   */
  const handleAllCalendars = useCallback((view_all: boolean) => {
    dispatch({ type: 'selected_all_calendars', view_all })
  }, [])

  const handlerAddEvent = () => {
    if (TipoNegocio == 0) {
      return (
        <AddEventSidebar
          calendars={calendars}
          calendarApi={calendarApi}
          handleAddEvent={handleAddEvent}
          handleUpdateEvent={handleUpdateEvent}
          handleDeleteEvent={handleDeleteEvent}
          addEventSidebarOpen={addEventSidebarOpen}
          handleAddEventSidebarToggle={handleAddEventSidebarToggle}
          handleSelectEvent={handleSelectEvent}
          onRefreshEvents={refreshCalendarEvents}
        />
      )
    }

    if (TipoNegocio == 1) {
      return (
        <AddEventSidebarServicios
          calendars={calendars}
          calendarApi={calendarApi}
          handleAddEvent={handleAddEvent}
          handleUpdateEvent={handleUpdateEvent}
          handleDeleteEvent={handleDeleteEvent}
          addEventSidebarOpen={addEventSidebarOpen}
          handleAddEventSidebarToggle={handleAddEventSidebarToggle}
          handleSelectEvent={handleSelectEvent}
          onRefreshEvents={refreshCalendarEvents}
        />
      )
    } else {
      return (
        <AddEventSidebarEmpresa
          calendars={calendars}
          calendarApi={calendarApi}
          handleAddEvent={handleAddEvent}
          handleUpdateEvent={handleUpdateEvent}
          handleDeleteEvent={handleDeleteEvent}
          addEventSidebarOpen={addEventSidebarOpen}
          handleAddEventSidebarToggle={handleAddEventSidebarToggle}
          handleSelectEvent={handleSelectEvent}
          onRefreshEvents={refreshCalendarEvents}
        />
      )
    }
  }

  return (
    <>
      <SidebarLeft
        mdAbove={mdAbove}
        leftSidebarOpen={leftSidebarOpen}
        calendars={calendars}
        calendarApi={calendarApi}
        calendarsColor={calendarsColor}
        handleSelectEvent={handleSelectEvent}
        handleAllCalendars={handleAllCalendars}
        handleCalendarsUpdate={handleCalendarsUpdate}
        handleLeftSidebarToggle={handleLeftSidebarToggle}
        handleAddEventSidebarToggle={handleAddEventSidebarToggle}
        handleLeftSidebarHoliday={handleLeftSidebarHoliday}
        handlerFilterOperador={handlerFilterOperador}
      />

      <div
        className='p-6 pbe-0 flex-grow overflow-visible bg-backgroundPaper rounded-e-[6px] rounded-s-[6px] md:rounded-s-[0px] step-2'

        // ...(mdAbove ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } : {})
      >
        <Calendar
          mdAbove={mdAbove}
          calendars={calendars}
          calendarApi={calendarApi}
          setCalendarApi={setCalendarApi}
          calendarsColor={calendarsColor}
          handleUpdateEvent={handleUpdateEvent}
          handleSelectEvent={handleSelectEvent}
          handleLeftSidebarToggle={handleLeftSidebarToggle}
          handleAddEventSidebarToggle={handleAddEventSidebarToggle}
        />
      </div>

      {handlerAddEvent()}

      <AddHoliday
         calendars={calendars}
         calendarApi={calendarApi}
         handleAddEvent={handleAddEvent}
         handleUpdateEvent={handleUpdateEvent}
         handleDeleteEvent={handleDeleteEvent}
         addEventSidebarOpen={addEventHolidayOpen}
         handleAddEventSidebarToggle={handleLeftSidebarHoliday}
         handleSelectEvent={handleSelectEvent}
         onRefreshEvents={refreshCalendarEvents} />
    </>
  )
}

export default AppCalendar
