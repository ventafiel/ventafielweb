'use client'

// React Imports
import { useCallback, useEffect, useReducer, useState } from 'react'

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

// CalendarColors Object
const calendarsColor: any = {
  Privado: 'error',
  Business: 'primary',
  Family: 'warning',
  Holiday: 'success',
  ETC: 'info'
}

/**
 * Contenedor del calendario de reservaciones.
 * Administra el estado del calendario, los handlers de selección, los filtros y el refresco de eventos.
 */
const AppCalendar = ({ events }: { events: EventType[] }) => {
  // States
  const [calendarApi, setCalendarApi] = useState<null | any>(null)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState<boolean>(false)
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState<boolean>(false)
  const [addEventHolidayOpen, setaddEventHolidayOpen] = useState<boolean>(false)


  // Vars
  const initialState: CalendarType = {
    events: events,
    selectedEvent: null,
    selectedCalendars: ['Privado', 'Business', 'Family', 'Holiday', 'ETC']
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
      const mappedEvents: EventType[] = reservaciones.map((x: any) => ({
        id: x.id,
        url: '',
        title: x.title,
        description: x.description,
        start: new Date(x.startDate),
        end: new Date(x.endDate),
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
      }))

      localStorage.setItem('Calendario', JSON.stringify(mappedEvents))
      dispatch({ type: 'replace_events', events: mappedEvents })
    } catch (error) {
      console.error('No se pudo refrescar el calendario', error)
    }
  }, [])

  useEffect(() => {
    // Solo se hidrata desde props externas en la primera carga o cuando el estado local está vacío,
    // de lo contrario un rerender del padre puede sobrescribir eventos recién refrescados.
    if (calendars.events.length === 0 && events.length > 0) {
      dispatch({ type: 'replace_events', events })
    }
  }, [events, calendars.events.length])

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
      articulo: Number(currentEvent?.articulo ?? fullCalendarEvent?.extendedProps?.articulo ?? fullCalendarEvent?.articulo ?? 0),
      eventId: Number(currentEvent?.eventId ?? fullCalendarEvent?.extendedProps?.eventId ?? fullCalendarEvent?.eventId ?? 0),
      isEnable: currentEvent?.isEnable ?? fullCalendarEvent?.extendedProps?.isEnable ?? fullCalendarEvent?.isEnable ?? true,
      extendedProps: {
        calendar: currentEvent?.extendedProps?.calendar ?? fullCalendarEvent?.extendedProps?.calendar ?? '',
        guests: currentEvent?.extendedProps?.guests ?? fullCalendarEvent?.extendedProps?.guests ?? [],
        description:
          currentEvent?.extendedProps?.description ??
          fullCalendarEvent?.extendedProps?.description ??
          ''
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
