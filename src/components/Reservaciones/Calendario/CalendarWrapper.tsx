'use client'

// React Imports
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'

// MUI Imports
import { useMediaQuery } from '@mui/material'
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { AddEventType, CalendarType, EventType, SucursalOption } from '@/types/apps/Reservaciones/calendarTypes'

// Reducer Imports
import calendarReducer from '@reducers/calendarReducer'

// View Imports
import Calendar from '@/components/Reservaciones/Calendario/Calendar'
import SidebarLeft from '@/components/Reservaciones/Calendario/SidebarLeft'
import AddEventSidebar from '@/components/Reservaciones/Calendario/AddEventSidebar'
import AddEventSidebarServicios from './AddEventSidebarServicios'
import AddEventSidebarEmpresa from './AddEventSidebarEmpresa'
import AddEventSidebarRenta from '@/components/Renta/Calendario/AddEventSidebarRenta'
import AddHoliday from './AddHoliday'
import { GetReservaciones } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { GetOrdenesEvents } from '@/libs/Renta/OrdenesAdapter'
import { GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import {
  normalizeReservacionesSucursalOptions,
  readReservacionesSucursalContext,
  writeReservacionesSucursalContext
} from '@/components/Reservaciones/Configuracion/Localidades/sucursalContext'

interface AppCalendarProps {
  events: EventType[]
  tipoNegocio?: number
  storageKey?: string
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
  // Rechaza valores vacíos explícitamente para evitar que eventos sin fecha
  // se mapeen automáticamente a la fecha actual (causa agrupamiento inesperado).
  if (value === undefined || value === null || String(value).trim() === '') return null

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

  return null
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
  const candidates = [item?.eventTypeId, item?.EventTypeId, item?.servicioId, item?.ServicioId, item?.eventId, item?.EventTypeBool, item?.Articulo, item?.articulo, item?.eventType]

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
 * Administra el estado del calendario, los handlers de selección, los filtros,
 * el refresco de eventos y el filtro por sucursal.
 */
const AppCalendar = (props: AppCalendarProps) => {
  const { events, tipoNegocio: propTipoNegocio, storageKey = 'Calendario' } = props
  const [calendarApi, setCalendarApi] = useState<null | any>(null)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState<boolean>(false)
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState<boolean>(false)
  const [addEventHolidayOpen, setaddEventHolidayOpen] = useState<boolean>(false)
  const hasHydratedInitialEventsRef = useRef(false)


  const UserInfo = useMemo(() => JSON.parse(localStorage.getItem('Values')!), [])

  const fallbackContext = useMemo(
    () => ({
      empresaId: Number(UserInfo.empresaId),
      rnc: UserInfo?.rnc,
      nombre: UserInfo?.empresaName ?? UserInfo?.empresa ?? UserInfo?.nombreEmpresa ?? 'Sucursal principal'
    }),
    [UserInfo]
  )

  const [sucursales, setSucursales] = useState<SucursalOption[]>([])

  // Para Restaurante (tipoNegocio=0), Servicios Profesionales (tipoNegocio=2)
  // y Servicios Personales (tipoNegocio=1) mostramos todas por defecto (0).
  // Para otros tipos: mostrar empresa principal por defecto.
  const isServiciosProfesionales = Number.isFinite(propTipoNegocio) ? propTipoNegocio === 2 : false
  const isServiciosPersonales = Number.isFinite(propTipoNegocio) ? propTipoNegocio === 1 : false


  const [selectedSucursalId, setSelectedSucursalId] = useState<number>(() => {
    if (propTipoNegocio === 0 || isServiciosProfesionales || isServiciosPersonales) {
      return 0
    }

    const saved = readReservacionesSucursalContext()

    if (saved && saved.empresaId) {
      return Number(saved.empresaId)
    }

    return isServiciosProfesionales ? 0 : fallbackContext.empresaId
  })

  /**
   * Carga la lista de sucursales disponibles al montar el componente.
   */
  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: fallbackContext.empresaId })

        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions(response, fallbackContext))
      } catch {
        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions([], fallbackContext))
      }
    }

    void loadSucursales()

    return () => {
      isMounted = false
    }
  }, [fallbackContext])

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

  // Prioriza el tipoNegocio recibido como prop; si no, intenta leerlo del localStorage
  const TipoNegocio = Number.isFinite(propTipoNegocio) ? propTipoNegocio : JSON.parse(localStorage.getItem('TipoNegocio') ?? '0')

  const handleAddEventSidebarToggle = useCallback(() => {
    setAddEventSidebarOpen(prev => !prev)
  }, [])

  /**
   * Vuelve a consultar las reservaciones en el backend para la sucursal activa.
   * Siempre usa el empresaId real del usuario y filtra por sucursalId cuando aplique.
    *
    * Nota: este método intenta inferir `tipoNegocio` desde los datos del backend
    * cuando la API puede devolver valores inconsistentes. Para `Servicios
    * Profesionales` (tipo 2) algunos campos como `servicioId`/`operarioId`
    * pueden aparecer en claves distintas; el mapeo unifica esas variantes.
   */
  const refreshCalendarEvents = useCallback(
    async (sucursalIdOverride?: number) => {
      try {
        const storedUser = localStorage.getItem('Values')

        if (!storedUser) return

        const parsedUser = JSON.parse(storedUser)

        // Usa el tipoNegocio ya resuelto de la prop o localStorage como fallback
        const tipoNegocio = Number.isFinite(propTipoNegocio)
          ? propTipoNegocio
          : Number(JSON.parse(localStorage.getItem('TipoNegocio') ?? '0'))

        const empresaId = Number(parsedUser?.empresaId ?? 0)

        if (!Number.isFinite(empresaId) || empresaId <= 0) return

        // Usa el override al cambiar de sucursal; si no, usa la del estado actual.
        const sucursalId = Number(sucursalIdOverride ?? selectedSucursalId ?? 0)
        const isSucursalInOptions = sucursales.some(sucursal => Number(sucursal.empresaId) === sucursalId)

        // Para Servicios Profesionales (tipoNegocio=2) queremos mostrar todas las sucursales
        // por defecto cuando `sucursalId === 0`. Pero si el usuario elige una sucursal
        // específica (>0), debemos enviar ese id al backend para filtrar las reservaciones.
        const resolvedSucursalId = Number.isFinite(sucursalId) && sucursalId > 0 && isSucursalInOptions
          ? sucursalId
          : undefined

        // Si este wrapper está siendo usado para el calendario de Renta,
        // usa el adapter `GetOrdenesEvents` que ya devuelve un shape compatible.
        if (storageKey === 'CalendarioRenta') {
          const rentaActivosCatalog = getStoredArray('RentaActivosCatalog')

          const resp = await GetOrdenesEvents(empresaId)
          const ordenes = Array.isArray(resp) ? resp : []

          const mappedEvents: EventType[] = ordenes.map((o: any) => {
            const startDate = parseCalendarDate(o.startDate) ?? new Date(0)
            const endDate = parseCalendarDate(o.endDate) ?? new Date(startDate.getTime())
            const activoId = Number(o.articulo ?? o.activoId ?? o.eventId ?? 0)

            const activoMatch = Array.isArray(rentaActivosCatalog)
              ? rentaActivosCatalog.find((item: any) => Number(item?.id ?? item?.Id ?? 0) === activoId)
              : null

            const categoriaNombre = String(
              o.categoriaName ??
              o.categoria ??
              activoMatch?.categoriaName ??
              o.eventType ??
              'Renta'
            ).trim()

            const activoNombre = String(
              o.activoNombre ??
              o.nombreActivo ??
              activoMatch?.nombre ??
              o.title ??
              o.nombre ??
              ''
            ).trim()

            return {
              id: o.id,
              url: '',
              title: o.factura ?? o.notes ?? activoNombre ?? o.title ?? '',
              description: o.description ?? o.notes ?? '',
              start: startDate as Date,
              end: endDate as Date,
              allDay: Boolean(o.allDay ?? false),
              sucursalId: Number(o.sucursalId ?? empresaId ?? 0),
              articulo: activoId > 0 ? activoId : null,
              eventId: o.eventId ?? null,
              categoria: categoriaNombre,
              categoriaName: categoriaNombre,
              categoriaId: o.categoriaId ?? o.CategoriaId ?? o.categoriaActivoId ?? activoMatch?.categoriaActivoId ?? null,
              activoNombre,
              usuarioReserva: o.usuarioReserva ?? o.clienteId ?? o.usuarioId ?? null,
              clienteId: o.clienteId ?? o.usuarioReserva ?? null,
              monto: Number(o.monto ?? 0),
              descuento: Number(o.descuento ?? 0),
              modalidad: o.modalidad ?? 'Horas',
              tiempoRenta: Number(o.tiempoRenta ?? 0),
              extendedProps: {
                calendar: categoriaNombre,
                categoria: categoriaNombre,
                categoriaName: categoriaNombre,
                categoriaId: o.categoriaId ?? o.CategoriaId ?? o.categoriaActivoId ?? activoMatch?.categoriaActivoId ?? null,
                activoNombre,
                articulo: activoId > 0 ? activoId : null,
                eventId: o.eventId ?? null,
                sucursalId: Number(o.sucursalId ?? empresaId ?? 0),
                isEnable: o.isEnable ?? true,
                tipoNegocioInferido: 0,
                usuarioReserva: o.usuarioReserva ?? o.clienteId ?? o.usuarioId ?? null,
                clienteId: o.clienteId ?? o.usuarioReserva ?? null,
                monto: Number(o.monto ?? 0),
                descuento: Number(o.descuento ?? 0),
                modalidad: o.modalidad ?? 'Horas',
                tiempoRenta: Number(o.tiempoRenta ?? 0),
                factura: o.factura ?? '',
                notes: o.notes ?? '',
                descripcion: o.description ?? o.notes ?? ''
              },
              isEnable: o.isEnable ?? true
            } as EventType
          })

          // Construir catálogo de Renta (categorías + activos) a partir de los eventos
          try {
            const existingCatalog = getStoredArray('RentaCatalog')

            const categoriasMap = new Map(
              Array.isArray(existingCatalog)
                ? existingCatalog
                  .filter((item: any) => String(item?.type ?? '') === 'categoria')
                  .map((item: any) => [String(item?.Nombre ?? '').trim(), item])
                : []
            )

            const activosMap = new Map(

              Array.isArray(existingCatalog)
                ? existingCatalog
                  .filter((item: any) => String(item?.type ?? '') === 'activo')
                  .map((item: any) => [Number(item?.Id ?? 0), item])
                : []
            )

            mappedEvents.forEach((o: any) => {
              const categoriaNombre = String(o.extendedProps?.calendar ?? o.eventType ?? 'Renta').trim()

              if (categoriaNombre) categoriasMap.set(categoriaNombre, { type: 'categoria', Nombre: categoriaNombre })

              const activoId = Number(o.articulo ?? o.eventId ?? 0)
              const activoNombre = String(o.activoNombre ?? o.title ?? '').trim()

              if (activoId > 0 && activoNombre) activosMap.set(activoId, { type: 'activo', Id: activoId, Nombre: activoNombre })
            })

            const rentaCatalog = [...categoriasMap.values(), ...activosMap.values()]

            if (rentaCatalog.length > 0) {
              localStorage.setItem('RentaCatalog', JSON.stringify(rentaCatalog))
            }
          } catch (e) {
            // no bloquear en caso de error de serialización
            console.warn('No se pudo construir RentaCatalog desde ordenes', e)
          }

          // Filtrar por sucursal seleccionada si existe más de una sucursal en el catálogo
          const filteredEvents = mappedEvents.filter((o: any) => {
            const evSucursalId = Number(o.sucursalId ?? o.extendedProps?.sucursalId ?? 0)

            if (sucursalId > 0 && sucursales.length > 1) {
              return evSucursalId === sucursalId
            }

            return true
          })

          localStorage.setItem(storageKey, JSON.stringify(mappedEvents))
          dispatch({ type: 'replace_events', events: filteredEvents })
          dispatch({ type: 'selected_all_calendars', view_all: true })

          return
        }

        const response = await GetReservaciones({
          empresaId,
          TipoNegocio: Number.isFinite(tipoNegocio) ? tipoNegocio : 0,
          sucursalId: resolvedSucursalId
        })

        const reservaciones = Array.isArray(response) ? response : []

        // Normaliza la respuesta del backend al formato que consume FullCalendar y el drawer.
        const mappedEvents: EventType[] = reservaciones.map((x: any) => {
          const startDate = parseCalendarDate(x.startDate) ?? new Date(0)
          const endDate = parseCalendarDate(x.endDate) ?? new Date(startDate.getTime())

          // Detecta automáticamente si realmente es tipoNegocio=2 (Servicios Profesionales)
          // basándose en los datos, ya que el backend a veces devuelve tipoNegocio=0 incorrecto
          const backendTipoNegocio = Number(x.tipoNegocio ?? x.TipoNegocio ?? 0)
          const hasOperario = Number(x.operarioId ?? x.OperarioId ?? 0) > 0
          const hasServicioNombre = String(x.servicioNombre ?? x.ServicioNombre ?? '').trim().length > 0

          const tipoNegocioInferido =
            backendTipoNegocio === 2 || (hasOperario && hasServicioNombre && backendTipoNegocio !== 1)
              ? 2
              : backendTipoNegocio

          // Usa el tipoNegocio inferido para el mapeo de campos
          const effectiveTipoNegocio = tipoNegocioInferido

          return {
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
                sucursalId: Number(
                  x.sucursalId ?? x.SucursalId ?? x.empresaid ?? x.Empresaid ?? empresaId ?? 0
                ),
                sucursalNombre: String(x.sucursalNombre ?? x.SucursalNombre ?? '').trim(),
                cantidadPersonas: Number(x.cantidadPersonas ?? x.CantidadPersonas ?? 0),
                zonaId: Number(
                  x.zonaId ??
                  x.ZonaId ??
                  x.localizacion ??
                  x.Localizacion ??
                  x.eventTypeId ??
                  x.EventTypeId ??
                  x.eventType ??
                  x.EventType ??
                  resolvedEventId ??
                  0
                ),
                zonaNombre: String(
                  x.zonaNombre ?? x.ZonaNombre ?? x.localizacionName ?? x.localizacion_nombre ?? x.zona ?? ''
                ).trim(),
                mesaId: Number(x.mesaId ?? x.MesaId ?? x.articulo ?? x.Articulo ?? x.id ?? x.Id ?? 0),
                mesaNombre: String(
                  x.mesaNombre ?? x.MesaNombre ?? x.nombre ?? x.Nombre ?? x.articuloNombre ?? x.mesaNombre ?? ''
                ).trim(),
                precio: Number(
                  x.precio ?? x.Precio ?? x.servicioPrecio ?? x.ServicioPrecio ?? x.price ?? x.Price ?? 0
                ),
                servicioPrecio: Number(
                  x.servicioPrecio ?? x.ServicioPrecio ?? x.precio ?? x.Precio ?? x.price ?? x.Price ?? 0
                ),
                servicioId: Number(
                  x.servicioId ?? x.ServicioId ?? x.serviceId ?? x.ServiceId ?? x.eventTypeId ?? x.EventTypeId ?? x.eventId ?? x.EventTypeBool ?? 0
                ),
                eventTypeId: Number(x.eventTypeId ?? x.EventTypeId ?? x.servicioId ?? x.ServicioId ?? 0),
                disponibleNombre: x.disponibleNombre ?? x.DisponibleNombre ?? null,
                disponibleCantidad: Number(x.disponibleCantidad ?? x.DisponibleCantidad ?? 0),
                servicioNombre: x.servicioNombre ?? x.ServicioNombre ?? x.eventTypeNombre ?? x.EventTypeNombre ?? null,
                operarioId: Number(x.operarioId ?? x.OperarioId ?? 0),
                operarioNombre: x.operarioNombre ?? x.OperarioNombre ?? null,
                start: startDate as Date,
                end: endDate as Date,
                allDay: resolveAllDay(x.allDay, startDate as Date, endDate as Date),
                extendedProps: {
                  calendar: resolveCalendarLabel(x, effectiveTipoNegocio),
                  description: x.description,
                  articulo:
                    effectiveTipoNegocio === 2 && Number(x.operarioId ?? x.OperarioId ?? 0) > 0
                      ? Number(x.operarioId ?? x.OperarioId)
                      : Number(x.articulo ?? x.Articulo ?? resolvedEventId ?? 0),
                  eventId: resolvedEventId,
                  sucursalId: Number(
                    x.sucursalId ?? x.SucursalId ?? x.empresaid ?? x.Empresaid ?? empresaId ?? 0
                  ),
                  sucursalNombre: String(x.sucursalNombre ?? x.SucursalNombre ?? '').trim(),
                  cantidadPersonas: Number(x.cantidadPersonas ?? x.CantidadPersonas ?? 0),
                  zonaId: Number(
                    x.zonaId ??
                    x.ZonaId ??
                    x.localizacion ??
                    x.Localizacion ??
                    x.eventTypeId ??
                    x.EventTypeId ??
                    x.eventType ??
                    x.EventType ??
                    resolvedEventId ??
                    0
                  ),
                  zonaNombre: String(
                    x.zonaNombre ?? x.ZonaNombre ?? x.localizacionName ?? x.localizacion_nombre ?? x.zona ?? ''
                  ).trim(),
                  mesaId: Number(x.mesaId ?? x.MesaId ?? x.articulo ?? x.Articulo ?? x.id ?? x.Id ?? 0),
                  mesaNombre: String(
                    x.mesaNombre ?? x.MesaNombre ?? x.nombre ?? x.Nombre ?? x.articuloNombre ?? x.mesaNombre ?? ''
                  ).trim(),
                  precio: Number(
                    x.precio ?? x.Precio ?? x.servicioPrecio ?? x.ServicioPrecio ?? x.price ?? x.Price ?? 0
                  ),
                  servicioPrecio: Number(
                    x.servicioPrecio ?? x.ServicioPrecio ?? x.precio ?? x.Precio ?? x.price ?? x.Price ?? 0
                  ),
                  servicioId: Number(
                    x.servicioId ?? x.ServicioId ?? x.serviceId ?? x.ServiceId ?? x.eventTypeId ?? x.EventTypeId ?? x.eventId ?? x.EventTypeBool ?? 0
                  ),
                  eventTypeId: Number(x.eventTypeId ?? x.EventTypeId ?? x.servicioId ?? x.ServicioId ?? 0),
                  disponibleNombre: x.disponibleNombre ?? x.DisponibleNombre ?? null,
                  disponibleCantidad: Number(x.disponibleCantidad ?? x.DisponibleCantidad ?? 0),
                  servicioNombre: x.servicioNombre ?? x.ServicioNombre ?? x.eventTypeNombre ?? x.EventTypeNombre ?? null,
                  operarioId: Number(x.operarioId ?? x.OperarioId ?? 0),
                  operarioNombre: x.operarioNombre ?? x.OperarioNombre ?? null,
                  usuarioId: resolvedUsuarioId,
                  isEnable: resolveIsEnabled(x),
                  tipoNegocioInferido: tipoNegocioInferido
                },
                articulo:
                  effectiveTipoNegocio === 2 && Number(x.operarioId ?? x.OperarioId ?? 0) > 0
                    ? Number(x.operarioId ?? x.OperarioId)
                    : Number(x.articulo ?? x.Articulo ?? resolvedEventId ?? 0),
                eventId: resolvedEventId,
                isEnable: resolveIsEnabled(x)
              }
            })()
          }
        })

        localStorage.setItem('Calendario', JSON.stringify(mappedEvents))

        // El reducer sincroniza allEvents + events visibles según filtros actuales.
        dispatch({ type: 'replace_events', events: mappedEvents })
        dispatch({ type: 'selected_all_calendars', view_all: true })
      } catch (error) {
        console.error('No se pudo refrescar el calendario', error)
      }
    },
    [selectedSucursalId, sucursales, propTipoNegocio, storageKey]
  )

  /**
   * Persiste el contexto de sucursal activo y refresca los eventos al cambiar sucursal.
   */
  const handleSucursalChange = useCallback(
    async (id: number) => {
      setSelectedSucursalId(id)

      if (id === 0) {
        // "Todas" - Clear context to show all reservations without branch filter
        writeReservacionesSucursalContext(null as any)
      } else {
        const selected = sucursales.find(s => s.empresaId === id)

        if (selected) {
          writeReservacionesSucursalContext(selected)
        }
      }

      // Reinicia los filtros al cambiar de sucursal para evitar mostrar zonas de otra sucursal.
      dispatch({ type: 'selected_all_calendars', view_all: false })

      await refreshCalendarEvents(id)
    },
    [refreshCalendarEvents, sucursales]
  )

  useEffect(() => {
    if (!hasHydratedInitialEventsRef.current && events.length > 0) {
      dispatch({ type: 'replace_events', events })
      hasHydratedInitialEventsRef.current = true
    }
  }, [events])

  useEffect(() => {
    const init = async () => {
      await refreshCalendarEvents()
      dispatch({ type: 'selected_all_calendars', view_all: true })
    }

    void init()
  }, [refreshCalendarEvents])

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
      headers: { 'Content-Type': 'application/json' }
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
      headers: { 'Content-Type': 'application/json' }
    })
      .then(res => res.json())
      .then(() => {
        dispatch({ type: 'deleted', eventId })
      })
  }

  /**
   * Normaliza el evento seleccionado antes de enviarlo al sidebar activo.
   *
   * Implementación clave:
   * - Construye un `normalizedEvent` a partir del evento de FullCalendar y del
   *   estado en memoria.
   * - Recupera una versión almacenada (`selectedById`) desde localStorage para
   *   preservar campos legacy.
   * - Genera un `mergedEvent` que combina `selectedById`, `currentEvent` y
   *   `normalizedEvent`, uniendo `extendedProps` de cada fuente.
   * - IMPORTANTE: el `mergedEvent` solo se usa cuando `TipoNegocio === 2`
   *   (Servicios Profesionales). Para otros tipos (p.ej. restaurante) se
   *   prioriza `currentEvent`/`normalizedEvent` sin aplicar el merge, evitando
   *   mezclar conceptos distintos (servicio vs zona/mesa).
   *
   * Esto evita que campos de servicios sobreescriban información sensible de
   * eventos de restaurante y mantiene compatibilidad con respuestas parciales
   * del backend.
   */
  const handleSelectEvent = useCallback(
    (event: EventType | null) => {
      if (!event) {
        dispatch({ type: 'selected_event', event: null as unknown as EventType })

        return
      }

      const fullCalendarEvent = event as any
      const eventId = Number(fullCalendarEvent?.id ?? fullCalendarEvent?._def?.publicId ?? 0)

      // Prioriza el evento en memoria para evitar abrir datos antiguos desde localStorage.
      const currentEvent = calendars.events.find(item => Number(item.id) === eventId)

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
        zonaId: Number(
          currentEvent?.zonaId ??
          fullCalendarEvent?.extendedProps?.zonaId ??
          fullCalendarEvent?.zonaId ??
          0
        ),
        zonaNombre:
          currentEvent?.zonaNombre ?? fullCalendarEvent?.extendedProps?.zonaNombre ?? fullCalendarEvent?.zonaNombre ?? '',
        mesaId: Number(
          currentEvent?.mesaId ?? fullCalendarEvent?.extendedProps?.mesaId ?? fullCalendarEvent?.mesaId ?? 0
        ),
        mesaNombre:
          currentEvent?.mesaNombre ?? fullCalendarEvent?.extendedProps?.mesaNombre ?? fullCalendarEvent?.mesaNombre ?? '',
        precio: Number(
          currentEvent?.precio ?? fullCalendarEvent?.extendedProps?.precio ?? fullCalendarEvent?.precio ?? 0
        ),
        servicioPrecio: Number(
          ((currentEvent as any)?.servicioPrecio ?? (fullCalendarEvent as any)?.extendedProps?.servicioPrecio ?? (fullCalendarEvent as any)?.servicioPrecio ?? currentEvent?.precio ?? (fullCalendarEvent as any)?.extendedProps?.precio ?? (fullCalendarEvent as any)?.precio) ?? 0
        ),
        servicioId: Number(
          (currentEvent as any)?.servicioId ??
          (currentEvent as any)?.extendedProps?.servicioId ??
          (fullCalendarEvent as any)?.extendedProps?.servicioId ??
          (fullCalendarEvent as any)?.servicioId ??
          0
        ),
        articulo: Number(
          currentEvent?.articulo ??
          fullCalendarEvent?.extendedProps?.articulo ??
          fullCalendarEvent?.articulo ??
          0
        ),
        eventId: resolveEventId({
          eventId: currentEvent?.eventId,
          EventTypeBool: fullCalendarEvent?.extendedProps?.eventId,
          Articulo: currentEvent?.articulo,
          articulo: fullCalendarEvent?.extendedProps?.articulo ?? fullCalendarEvent?.articulo,
          eventType: fullCalendarEvent?.extendedProps?.calendar
        }),
        isEnable:
          currentEvent?.isEnable ??
          fullCalendarEvent?.extendedProps?.isEnable ??
          fullCalendarEvent?.isEnable ??
          true,
        extendedProps: {
          calendar:
            currentEvent?.extendedProps?.calendar ?? fullCalendarEvent?.extendedProps?.calendar ?? '',
          guests:
            currentEvent?.extendedProps?.guests ?? fullCalendarEvent?.extendedProps?.guests ?? [],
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
          ),
          zonaId: Number(
            currentEvent?.extendedProps?.zonaId ??
            currentEvent?.zonaId ??
            fullCalendarEvent?.extendedProps?.zonaId ??
            fullCalendarEvent?.zonaId ??
            0
          ),
          zonaNombre:
            currentEvent?.extendedProps?.zonaNombre ??
            currentEvent?.zonaNombre ??
            fullCalendarEvent?.extendedProps?.zonaNombre ??
            fullCalendarEvent?.zonaNombre ??
            '',
          mesaId: Number(
            currentEvent?.extendedProps?.mesaId ??
            currentEvent?.mesaId ??
            fullCalendarEvent?.extendedProps?.mesaId ??
            fullCalendarEvent?.mesaId ??
            0
          ),
          mesaNombre:
            currentEvent?.extendedProps?.mesaNombre ??
            currentEvent?.mesaNombre ??
            fullCalendarEvent?.extendedProps?.mesaNombre ??
            fullCalendarEvent?.mesaNombre ??
            '',
          precio: Number(
            currentEvent?.extendedProps?.precio ??
            currentEvent?.precio ??
            fullCalendarEvent?.extendedProps?.precio ??
            fullCalendarEvent?.precio ??
            0
          ),
          servicioPrecio: Number(
            ((currentEvent as any)?.extendedProps?.servicioPrecio as any) ??
            ((currentEvent as any)?.servicioPrecio as any) ??
            currentEvent?.extendedProps?.precio ??
            currentEvent?.precio ??
            (fullCalendarEvent as any)?.extendedProps?.servicioPrecio ??
            (fullCalendarEvent as any)?.servicioPrecio ??
            (fullCalendarEvent as any)?.extendedProps?.precio ??
            (fullCalendarEvent as any)?.precio ??
            0
          ),
          servicioId: Number(
            (currentEvent as any)?.extendedProps?.servicioId ??
            (currentEvent as any)?.servicioId ??
            (fullCalendarEvent as any)?.extendedProps?.servicioId ??
            (fullCalendarEvent as any)?.servicioId ??
            0
          )
        } as any
      } as EventType

      const eventsFromStorage: Array<any> =
        typeof window !== 'undefined' ? JSON.parse(localStorage.getItem(storageKey) ?? '[]') : []

      const selectedById =
        normalizedEvent.id > 0
          ? eventsFromStorage.find(x => Number(x.id) === Number(normalizedEvent.id))
          : null

      const mergedEvent: EventType = {
        ...(selectedById ?? {}),
        ...(currentEvent ?? {}),
        ...normalizedEvent,
        extendedProps: {
          ...(selectedById?.extendedProps ?? {}),
          ...(currentEvent?.extendedProps ?? {}),
          ...(normalizedEvent?.extendedProps ?? {})
        }
      } as EventType

      /**
       * Decide cuál evento enviar al drawer:
       * - Para Renta o Servicios (tipo 1/2) usamos `mergedEvent` para conservar
       *   campos legacy y evitar perder `servicioPrecio`/`servicioNombre`.
       * - Para otros tipos usamos el evento normalizado actual.
       */
      const selectedEventToDispatch = storageKey === 'CalendarioRenta' || TipoNegocio === 1 || TipoNegocio === 2
        ? mergedEvent
        : ((currentEvent ?? normalizedEvent ?? selectedById) as EventType)

      // Prefer the freshly normalized event (from FullCalendar/current selection).
      // Fall back to stored events in localStorage only when normalized data is absent.
      dispatch({
        type: 'selected_event',
        event: selectedEventToDispatch
      })
    },
    [TipoNegocio, calendars.events, storageKey]
  )

  /**
 * Filtra el calendario por operador cuando el modo de reservación lo requiere.
 */
  const handlerFilterOperador = useCallback((Operador: number) => {
    dispatch({ type: 'selected_Operador', Operador })
  }, [])

  /**
 * Alterna la visibilidad de una categoría de calendario en los filtros del sidebar.
 */
  const handleCalendarsUpdate = useCallback((calendar: string | number) => {
    dispatch({ type: 'selected_calendars', calendar })
  }, [])

  /**
 * Selecciona o limpia todos los filtros del calendario de una sola vez.
 */
  const handleAllCalendars = useCallback((view_all: boolean) => {
    dispatch({ type: 'selected_all_calendars', view_all })
  }, [])

  const handlerAddEvent = () => {
    // Si estamos editando un evento, usa su tipoNegocioInferido para determinar el drawer correcto
    const effectiveType = calendars.selectedEvent?.extendedProps?.tipoNegocioInferido ?? TipoNegocio

    if (storageKey === 'CalendarioRenta') {

      return (
        <AddEventSidebarRenta
          calendars={calendars}
          calendarApi={calendarApi}
          handleAddEvent={handleAddEvent}
          handleUpdateEvent={handleUpdateEvent}
          handleDeleteEvent={handleDeleteEvent}
          addEventSidebarOpen={addEventSidebarOpen}
          handleAddEventSidebarToggle={handleAddEventSidebarToggle}
          handleSelectEvent={handleSelectEvent}
          onRefreshEvents={refreshCalendarEvents}
          selectedSucursalId={selectedSucursalId}
        />
      )
    }

    if (effectiveType === 0) {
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
          selectedSucursalId={selectedSucursalId}
        />
      )
    }

    if (effectiveType === 1) {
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
          selectedSucursalId={selectedSucursalId}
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
          selectedSucursalId={selectedSucursalId}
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
        handleCalendarsUpdate={handleCalendarsUpdate as any}
        handleLeftSidebarToggle={handleLeftSidebarToggle}
        handleAddEventSidebarToggle={handleAddEventSidebarToggle}
        handleLeftSidebarHoliday={handleLeftSidebarHoliday}
        handlerFilterOperador={handlerFilterOperador}
        selectedSucursalId={selectedSucursalId}
        sucursales={sucursales}
        handleSucursalChange={handleSucursalChange}
        isRenta={storageKey === 'CalendarioRenta'}
      />

      <div className='p-6 pbe-0 flex-grow overflow-visible bg-backgroundPaper rounded-e-[6px] rounded-s-[6px] md:rounded-s-[0px] step-2'>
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
          selectedSucursalId={selectedSucursalId}
          sucursales={sucursales}
          handleSucursalChange={handleSucursalChange}
          tipoNegocio={TipoNegocio}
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
        onRefreshEvents={refreshCalendarEvents}
      />
    </>
  )
}

export default AppCalendar
