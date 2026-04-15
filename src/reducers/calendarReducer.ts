// Type Imports
import type {
  CalendarActionType,
  CalendarFiltersType,
  CalendarType,
  EventType
} from '@/types/apps/Reservaciones/calendarTypes'

const getStoredCalendarEvents = (): EventType[] => {
  if (typeof window === 'undefined') return []

  try {
    const raw = localStorage.getItem('Calendario')

    return raw ? (JSON.parse(raw) as EventType[]) : []
  } catch {
    return []
  }
}

export default function calendarReducer(calendars: CalendarType, action: CalendarActionType): CalendarType {
  switch (action.type) {
    case 'replace_events': {
      return {
        ...calendars,
        events: action.events ?? []
      }
    }

    case 'added': {
      return {
        ...calendars,
        events: [...calendars.events, action.event as EventType]
      }
    }

    case 'updated': {
      const events = calendars.events.map(event => {
        if (event.id === action.event?.id) {
          return action.event
        } else {
          return event
        }
      })

      return {
        ...calendars,
        events
      }
    }

    case 'deleted': {
      const events = calendars.events.filter(event => event.id !== action.eventId)

      return {
        ...calendars,
        events
      }
    }

    case 'selected_event': {
      return { ...calendars, selectedEvent: action.event }
    }

    case 'selected_calendars': {
      const allEvents = getStoredCalendarEvents()
      const selected_calendars = calendars.selectedCalendars

      const index = calendars.selectedCalendars.indexOf(action.calendar as string)


      if (index !== -1) {
        selected_calendars.splice(index, 1)
      } else {
        selected_calendars.push(action.calendar as CalendarFiltersType)
      }

      // Filter events based on the updated selected_calendars
      const selected_events = allEvents.filter(event =>
        selected_calendars.includes(event.extendedProps.calendar as CalendarFiltersType)
      )

      return { ...calendars, events: selected_events, selectedCalendars: selected_calendars }
    }

    case 'selected_Operador': {
      const allEvents = getStoredCalendarEvents()

      let selected_events:any = []

      if(action.Operador == 0){
        selected_events = allEvents
      }
      else {
        selected_events = allEvents.filter(event =>
          event.articulo == action.Operador
        )
      }

      return { ...calendars, events: selected_events }
    }

    case 'selected_all_calendars': {
      const allEvents = getStoredCalendarEvents()
      const TipoNegocio = JSON?.parse(localStorage.getItem("TipoNegocio")!)

      const AllServicios = JSON?.parse(localStorage.getItem(TipoNegocio == 0 ? "Localidades" : "Servicios")!)

      const selected_calendars: CalendarFiltersType[] = Array.isArray(AllServicios)
        ? AllServicios.map((item: any) => item?.Nombre).filter(Boolean)
        : []

      let calendar_events = allEvents

      if (!action.view_all) {
        calendar_events = []
      }

      return { ...calendars, events: calendar_events, selectedCalendars: selected_calendars }
    }

    default: {
      throw Error('Unknown action: ' + action.type)
    }
  }
}
