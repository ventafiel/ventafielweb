// Type Imports
import type {
  CalendarActionType,
  CalendarFiltersType,
  CalendarType,
  EventType
} from '@/types/apps/Reservaciones/calendarTypes'

/**
 * Determina si un ítem de catálogo debe considerarse visible en filtros.
 *
 * Regla aplicada:
 * - Restaurante (`TipoNegocio == 0`): solo zonas habilitadas.
 * - Servicios/Empresa: se mantiene el catálogo completo.
 *
 * @param item Ítem del catálogo de `Localidades` o `Servicios`.
 * @returns `true` cuando el ítem puede participar en filtros del calendario.
 */
const isEnabledCatalogItem = (item: any) => {
  const tipoNegocio = JSON?.parse(localStorage.getItem('TipoNegocio')!)

  // Solo se filtra por habilitado para zonas (restaurante).
  if (tipoNegocio != 0) return true

  const value = item?.isEnable ?? item?.IsEnable ?? item?.enable ?? item?.Enable

  return value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true'
}

const normalizeText = (value: any) => String(value ?? '').trim().toLowerCase()

/**
 * Obtiene los nombres válidos de filtros (zonas/servicios) según el tipo de negocio activo.
 * @returns Lista de nombres que pueden usarse en los checkboxes del sidebar.
 */
const getValidCalendarNames = (): CalendarFiltersType[] => {
  if (typeof window === 'undefined') return []

  try {
    const rentaCatalog = JSON?.parse(localStorage.getItem('RentaCatalog')!)

    if (Array.isArray(rentaCatalog) && rentaCatalog.length > 0) {
      return rentaCatalog.map((item: any) => item?.Nombre).filter(Boolean)
    }

    const tipoNegocio = JSON?.parse(localStorage.getItem('TipoNegocio')!)
    const allServicios = JSON?.parse(localStorage.getItem(tipoNegocio == 0 ? 'Localidades' : 'Servicios')!)

    return Array.isArray(allServicios)
      ? allServicios.filter((item: any) => isEnabledCatalogItem(item)).map((item: any) => item?.Nombre).filter(Boolean)
      : []
  } catch {
    return []
  }
}

/**
 * Obtiene el catálogo crudo (Localidades o Servicios) para mapear filtros por id.
 * @returns Arreglo de entidades del catálogo activo o arreglo vacío si no hay datos.
 */
const getCalendarCatalogItems = () => {
  if (typeof window === 'undefined') return []

  try {
    const rentaCatalog = JSON?.parse(localStorage.getItem('RentaCatalog')!)

    if (Array.isArray(rentaCatalog) && rentaCatalog.length > 0) {
      return rentaCatalog
    }

    const tipoNegocio = JSON?.parse(localStorage.getItem('TipoNegocio')!)
    const allServicios = JSON?.parse(localStorage.getItem(tipoNegocio == 0 ? 'Localidades' : 'Servicios')!)

    return Array.isArray(allServicios) ? allServicios.filter((item: any) => isEnabledCatalogItem(item)) : []
  } catch {
    return []
  }
}

/**
 * Resuelve el id numérico del recurso asociado al evento.
 * Soporta múltiples campos para tolerar respuestas heterogéneas del backend.
 * @param event Evento normalizado del calendario.
 * @returns Id positivo del recurso o 0 si no se pudo resolver.
 */
const getNumericEventResourceId = (event: EventType) => {
  for (const candidate of [
    (event as any)?.categoriaId,
    (event as any)?.extendedProps?.categoriaId,
    (event as any)?.categoriaActivoId,
    (event as any)?.extendedProps?.categoriaActivoId,
    (event as any)?.activoId,
    (event as any)?.extendedProps?.activoId,
    (event as any)?.articulo,
    (event as any)?.extendedProps?.articulo,
    (event as any)?.eventId,
    (event as any)?.extendedProps?.eventId,
    (event as any)?.extendedProps?.calendar
  ]) {
    const parsed = Number(candidate)

    if (Number.isFinite(parsed) && parsed > 0) return parsed
  }

  return 0
}

/**
 * Mapea los filtros seleccionados por nombre a un set de ids de catálogo.
 * Esto permite filtrar correctamente aunque el evento venga con nombre o id.
 * @param catalogItems Catálogo actual de zonas/servicios.
 * @param selectedByName Nombres de filtros marcados en el sidebar.
 * @returns Conjunto de ids válidos para filtrar eventos.
 */
const getSelectedResourceIds = (catalogItems: any[], selectedByName: string[]) => {
  return new Set(
    catalogItems
      .filter((item: any) => selectedByName.includes(normalizeText(item?.Nombre ?? '')))
      .map((item: any) => Number(item?.Id ?? item?.ID))
      .filter((id: number) => Number.isFinite(id) && id > 0)
  )
}

/**
 * Filtra eventos por selección actual de calendarios.
 * Primero intenta por nombre visible y luego por id del recurso para evitar desincronización.
 * @param events Conjunto de eventos fuente.
 * @param selectedCalendars Nombres de filtros seleccionados.
 * @returns Eventos visibles para la selección activa.
 */
const filterEventsBySelectedCalendars = (
  events: EventType[],
  selectedCalendars: CalendarFiltersType[],
  selectedCategoryIds?: number[]
) => {
  const catalogItems = getCalendarCatalogItems()
  const selectedByName = selectedCalendars.map(name => normalizeText(name))
  const selectedResourceIds = getSelectedResourceIds(catalogItems, selectedByName)

  const explicitIds = Array.isArray(selectedCategoryIds) ? new Set(selectedCategoryIds.filter(n => Number.isFinite(n) && n > 0)) : new Set<number>()

  return events.filter(event => {
    const calendarLabel = normalizeText(
      (event as any)?.categoriaName ??
      (event as any)?.categoria ??
      (event as any)?.extendedProps?.categoriaName ??
      (event as any)?.extendedProps?.categoria ??
      (event as any)?.extendedProps?.calendar ??
      ''
    )

    if (selectedByName.includes(calendarLabel)) return true

    if (selectedResourceIds.size === 0 && explicitIds.size === 0) return false

    const resourceId = getNumericEventResourceId(event)

    return resourceId > 0 && (selectedResourceIds.has(resourceId) || explicitIds.has(resourceId))
  })
}

/**
 * Reducer central del calendario de reservaciones.
 * @param calendars Estado actual del calendario.
 * @param action Acción disparada por UI o sincronización.
 * @returns Nuevo estado del calendario sin mutar el estado previo.
 */
export default function calendarReducer(calendars: CalendarType, action: CalendarActionType): CalendarType {
  switch (action.type) {
    case 'replace_events': {
      // Reemplaza y sincroniza la fuente canónica (allEvents) tras un refresh del backend.
      const incomingEvents = action.events ?? []
      const validCalendarNames = getValidCalendarNames()

      const selectedCalendars = [...calendars.selectedCalendars].filter(name =>
        validCalendarNames.includes(name as CalendarFiltersType)
      )

      const selectedCategoryIds = Array.isArray((calendars as any).selectedCategoryIds) ? (calendars as any).selectedCategoryIds : []

      const events = selectedCalendars.length > 0 || selectedCategoryIds.length > 0
        ? filterEventsBySelectedCalendars(incomingEvents, selectedCalendars, selectedCategoryIds)
        : incomingEvents

      return {
        ...calendars,
        allEvents: incomingEvents,
        events,
        selectedCalendars
      }
    }

    case 'added': {
      // Inserta en allEvents y recalcula la vista actual respetando filtros activos.
      const allEvents = [...calendars.allEvents, action.event as EventType]

      const selectedCategoryIds = Array.isArray((calendars as any).selectedCategoryIds) ? (calendars as any).selectedCategoryIds : []

      const events = (calendars.selectedCalendars.length > 0 || selectedCategoryIds.length > 0)
        ? filterEventsBySelectedCalendars(allEvents, calendars.selectedCalendars, selectedCategoryIds)
        : allEvents

      return {
        ...calendars,
        allEvents,
        events
      }
    }

    case 'updated': {
      // Actualiza en allEvents y reevalúa filtros para no requerir recarga completa.
      const allEvents = calendars.allEvents.map(event => {
        if (event.id === action.event?.id) {
          return action.event
        } else {
          return event
        }
      })

      const selectedCategoryIds = Array.isArray((calendars as any).selectedCategoryIds) ? (calendars as any).selectedCategoryIds : []

      const events = (calendars.selectedCalendars.length > 0 || selectedCategoryIds.length > 0)
        ? filterEventsBySelectedCalendars(allEvents, calendars.selectedCalendars, selectedCategoryIds)
        : allEvents

      return {
        ...calendars,
        allEvents,
        events
      }
    }

    case 'deleted': {
      // Elimina desde allEvents y vuelve a componer la vista filtrada.
      const allEvents = calendars.allEvents.filter(event => event.id !== action.eventId)

      const selectedCategoryIds = Array.isArray((calendars as any).selectedCategoryIds) ? (calendars as any).selectedCategoryIds : []

      const events = (calendars.selectedCalendars.length > 0 || selectedCategoryIds.length > 0)
        ? filterEventsBySelectedCalendars(allEvents, calendars.selectedCalendars, selectedCategoryIds)
        : allEvents

      return {
        ...calendars,
        allEvents,
        events
      }
    }

    case 'selected_event': {
      // Guarda el evento activo para abrir drawer en modo edición.
      return { ...calendars, selectedEvent: action.event }
    }

    case 'selected_calendars': {
      // Alterna un filtro individual de zona/servicio y recalcula eventos visibles.
      const allEvents = calendars.allEvents
      const valid_calendar_names = getValidCalendarNames()

      
      const selected_calendars = [...calendars.selectedCalendars].filter(name =>
        valid_calendar_names.includes(name as CalendarFiltersType)
      )

      const selectedCategoryIds = Array.isArray((calendars as any).selectedCategoryIds) ? [...(calendars as any).selectedCategoryIds] : []

      const calendarName = String(action.calendar ?? '')
      const index = selected_calendars.indexOf(calendarName)

      const isAllSelected =
        valid_calendar_names.length > 0 && selected_calendars.length === valid_calendar_names.length

      if (isAllSelected) {
        const singleSelected = [calendarName as CalendarFiltersType]
        const selected_events = filterEventsBySelectedCalendars(allEvents, singleSelected, selectedCategoryIds)

        return { ...calendars, events: selected_events, selectedCalendars: singleSelected }
      }


      if (index !== -1) {
        selected_calendars.splice(index, 1)
      } else {
        selected_calendars.push(calendarName as CalendarFiltersType)
      }

      // Filter events based on the updated selected_calendars and selectedCategoryIds
      const selected_events = filterEventsBySelectedCalendars(allEvents, selected_calendars, selectedCategoryIds)

      return { ...calendars, events: selected_events, selectedCalendars: selected_calendars }
    }

    case 'selected_Operador': {
      // Aplica filtro de operador sobre la fuente en memoria para evitar datos stale.
      const allEvents = calendars.allEvents

      let selected_events: any = []

      if (action.Operador == 0) {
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
      // Marca o desmarca todos los filtros disponibles sin perder allEvents.
      const allEvents = calendars.allEvents
      const all_calendar_names = getValidCalendarNames()

      const selected_calendars: CalendarFiltersType[] = action.view_all ? all_calendar_names : []

      // Also mark all ids when view_all is true
      const catalogItems = getCalendarCatalogItems()
      const allIds = catalogItems.map((it: any) => Number(it?.Id ?? it?.ID)).filter((n: number) => Number.isFinite(n) && n > 0)

      let calendar_events = allEvents

      if (!action.view_all) {
        calendar_events = []
      }

      const result: any = { ...calendars, events: calendar_events, selectedCalendars: selected_calendars }

      result.selectedCategoryIds = action.view_all ? allIds : []

      return result
    }

    default: {
      throw Error('Unknown action: ' + action.type)
    }
  }
}
