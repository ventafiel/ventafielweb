// Type Imports
import type { ThemeColor } from '@core/types'

export type CalendarFiltersType = any
export type EventDateType = Date | null | undefined
export type CalendarColors = {
  ETC: ThemeColor
  Family: ThemeColor
  Holiday: ThemeColor
  Privado: ThemeColor
  Business: ThemeColor
}
export type CalendarType = {

  // Fuente canónica de eventos para refrescos y cambios de filtros sin depender de localStorage.
  allEvents: EventType[]
  events: EventType[]
  selectedEvent: null | any
  selectedCalendars: string[]
  selectedCategoryIds?: number[]
}
export type EventType = {
  id: number
  url: string
  title: string
  description: string
  usuarioId?: number
  sucursalId?: number
  sucursalNombre?: string
  cantidadPersonas?: number
  zonaId?: number
  zonaNombre?: string
  mesaId?: number
  mesaNombre?: string
  precio?: number
  servicioPrecio?: number
  servicioId?: number
  eventTypeId?: number
  disponibleNombre?: string | null
  disponibleCantidad?: number
  servicioNombre?: string | null
  operarioId?: number
  operarioNombre?: string | null
  allDay: boolean
  end: Date | string
  start: Date | string
  articulo: number
  eventId: number
  isEnable: boolean
  extendedProps: {
    calendar?: string
    description?: string
    guests?: string[] | string | undefined
    sucursalId?: number
    sucursalNombre?: string
    cantidadPersonas?: number
    zonaId?: number
    zonaNombre?: string
    mesaId?: number
    mesaNombre?: string
    precio?: number
    servicioPrecio?: number
    servicioId?: number
    eventTypeId?: number
    disponibleNombre?: string | null
    disponibleCantidad?: number
    servicioNombre?: string | null
    operarioId?: number
    operarioNombre?: string | null
  }
}
export type AddEventType = Omit<EventType, 'id'>

export type SucursalOption = {
  empresaId: number
  nombre?: string
  rnc?: string
}

export type SidebarLeftProps = {
  mdAbove: boolean
  calendarApi: any
  calendars: CalendarType
  leftSidebarOpen: boolean
  calendarsColor: CalendarColors
  handleLeftSidebarToggle: () => void
  handleAddEventSidebarToggle: () => void
  handleAllCalendars: (val: boolean) => void
  handleSelectEvent: (event: EventType | null) => void
  handleCalendarsUpdate: (val: string | number) => void
  handleLeftSidebarHoliday: () => void
  handlerFilterOperador: (Operador: number) => void

  // Nuevas props para filtro por sucursal
  selectedSucursalId: number
  sucursales: SucursalOption[]
  handleSucursalChange: (id: number) => void
  isRenta?: boolean
}

/**
 * Contrato de props para el drawer de eventos del calendario de reservaciones.
 * Este drawer se reutiliza en distintos modos de reservación (restaurante,
 * servicios y servicios con operadores), por eso los callbacks son genéricos.
 */
export type AddEventSidebarType = {
  calendars: CalendarType
  calendarApi: any
  addEventSidebarOpen: boolean
  handleAddEvent: (event: AddEventType) => void
  handleUpdateEvent: (event: EventType) => void
  handleDeleteEvent: (eventId: EventType['id']) => void
  handleAddEventSidebarToggle: () => void
  handleSelectEvent: (event: EventType | null) => void
  onRefreshEvents?: () => Promise<void> | void

  // Optional: id of the currently selected sucursal (branch) to scope zonas
  selectedSucursalId?: number | string
}

/**
 * Acciones del reducer usadas para mantener sincronizado el estado del calendario de reservaciones.
 * El calendario puede filtrarse, actualizarse, limpiarse y reemplazarse con datos de la API.
 */
export type CalendarActionType = {
  type:
    | 'added'
    | 'updated'
    | 'deleted'
    | 'selected_event'
    | 'selected_calendars'
    | 'selected_all_calendars'
    | 'selected_Operador'
    | 'replace_events'
  event?: EventType
  events?: EventType[]
  calendar?: CalendarFiltersType
  eventId?: number
  view_all?: boolean
  Operador?: number
}
