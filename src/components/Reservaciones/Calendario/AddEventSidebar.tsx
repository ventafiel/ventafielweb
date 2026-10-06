'use client'

// React Imports
import { useState, useEffect, forwardRef, useMemo, useCallback, useRef } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import Switch from '@mui/material/Switch'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import type { Theme } from '@mui/material/styles'

// Third-party Imports
import { useForm } from 'react-hook-form'
import PerfectScrollbar from 'react-perfect-scrollbar'

// Type Imports
import type { EventDateType, AddEventSidebarType } from '@/types/apps/Reservaciones/calendarTypes'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput } from '@/utils/formatNumberInput'

// Styled Component Imports
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { GetDisponibilidad, GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {
  CreateReservaciones_Espacio,
  GetMesaDisponible,
  GetAllHorarioDisponibleMesa,
  GetReservaciones_Disponibles,
  DeleteReservasRequest,
  UpdateReservacion_Personal,
  ValidReservacion
} from '@/libs/ReservacionesApi/ReservacionesRequest'
import { NotificationSendUser } from '@/libs/Notifications/NotificationMain'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

import { Alert } from '@mui/material'
import { useTour } from '@reactour/tour'
import Swal from 'sweetalert2'

const getSwalTarget = () => document.getElementById('reservaciones-calendar-drawer') as HTMLElement | null

interface PickerProps {
  label?: string
  error?: boolean
  registername?: string
}

type TimeAvailable = {
  IsDayAvaileable: boolean
  TimeStart: Date
  TimeEnd: Date

}

type Localidades = {
  localidad?: { ID: number; Nombre: string; isEnable?: boolean | number | string; IsEnable?: boolean | number | string }[]
}
type Articulos = {
  articulos?: {
    id: number
    nombre: string
    localizacion?: number | string
    Localizacion?: number | string
    localizacionId?: number | string
    zonaId?: number | string
    cantidad: number
    precio: number
  }[]
}

type DisponibilidadConfig = {
  horario?: any[]
  disponibilidad?: any[]
}

type SucursalOption = {
  id: string
  nombre: string
  isPrincipal?: boolean
}

const dayMapping = [
  { enabledKey: 'Domingo', startKey: 'HoraInicio_Domingo', endKey: 'HoraFin_Domingo' },
  { enabledKey: 'Lunes', startKey: 'HoraInicio_Lunes', endKey: 'HoraFin_Lunes' },
  { enabledKey: 'Martes', startKey: 'HoraInicio_Martes', endKey: 'HoraFin_Martes' },
  { enabledKey: 'Miercoles', startKey: 'HoraInicio_Miercoles', endKey: 'HoraFin_Miercoles' },
  { enabledKey: 'Jueves', startKey: 'HoraInicio_Jueves', endKey: 'HoraFin_Jueves' },
  { enabledKey: 'Viernes', startKey: 'HoraInicio_Viernes', endKey: 'HoraFin_Viernes' },
  { enabledKey: 'Sabado', startKey: 'HoraInicio_Sabado', endKey: 'HoraFin_Sabado' }
]

/**
 * Valores del formulario para el drawer de reservaciones de restaurante.
 */
type FormDataType = {
  title: string
  StartDate: Date
  EndDate: Date
  description: string
  EventType: number
  EventTypes: { id: number; nombre: string }[]
  allDay: boolean
  QTY: number
  price: number
  Total: number
  articulo: number
}

/**
 * Evalúa si dos fechas pertenecen al mismo día calendario.
 * @param a Fecha A.
 * @param b Fecha B.
 * @returns `true` cuando año/mes/día coinciden.
 */
const isSameDay = (a: Date, b: Date) => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

/**
 * Convierte un slot de backend a Date utilizable en el datepicker.
 * @param rawValue Valor crudo de slot (ISO o HH:mm).
 * @param baseDate Día base para completar hora cuando el slot viene sin fecha.
 * @returns Fecha parseada o `null` si no es válida.
 */
const parseSlotDate = (rawValue: string, baseDate: Date) => {
  if (!rawValue) return null

  if (rawValue.includes('T') || rawValue.includes('-')) {
    const parsed = new Date(rawValue)

    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  const timeMatch = rawValue.match(/^(\d{1,2}):(\d{2})/)

  if (!timeMatch) return null

  const parsed = new Date(baseDate)

  parsed.setHours(Number(timeMatch[1]), Number(timeMatch[2]), 0, 0)

  return parsed
}

/**
 * Convierte una hora (HH:mm) en un Date sobre la fecha base recibida.
 */
const parseTimeOnDate = (baseDate: Date, rawTime?: string) => {
  if (!rawTime) return null

  const match = String(rawTime).match(/(\d{1,2}):(\d{2})/)

  if (!match) return null

  const parsed = new Date(baseDate)

  parsed.setHours(Number(match[1]), Number(match[2]), 0, 0)

  return parsed
}

/**
 * Normaliza el estado de disponibilidad de un slot de mesa.
 */
const getMesaStatus = (item: any) => {
  return String(item?.statusMesa ?? item?.StatusMesa ?? '').trim().toUpperCase()
}

/**
 * Obtiene la ventana horaria válida de la empresa para un día específico.
 */
const getBusinessWindow = (config: DisponibilidadConfig | null, date: Date) => {
  if (!config) return null

  const dayConfig = dayMapping[date.getDay()]
  const disponibilidad = config.disponibilidad?.[0]
  const horario = config.horario?.[0]

  if (!dayConfig || !disponibilidad || !horario) return null
  if (!disponibilidad[dayConfig.enabledKey]) return null

  const start = parseTimeOnDate(date, horario[dayConfig.startKey])
  const end = parseTimeOnDate(date, horario[dayConfig.endKey])

  if (!start || !end) return null

  return { start, end }
}

/**
 * Suma minutos a una fecha sin mutar la instancia original.
 */
const addMinutes = (base: Date, minutes: number) => {
  return new Date(base.getTime() + minutes * 60000)
}

/**
 * Obtiene el identificador de sucursal desde múltiples llaves posibles.
 * @param item Registro crudo proveniente de backend.
 * @returns Id de sucursal normalizado o cadena vacía cuando no existe.
 */
const getSucursalId = (item: any) => {
  const candidates = [item?.empresaid, item?.empresaId, item?.sucursalid, item?.SucursalId, item?.id, item?.ID, item?.rnc]

  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null) continue

    const normalized = String(candidate).trim()

    if (normalized.length > 0) return normalized
  }

  return ''
}

/**
 * Obtiene el nombre visible de sucursal desde múltiples llaves posibles.
 * @param item Registro crudo proveniente de backend.
 * @returns Nombre visible de sucursal o valor genérico de respaldo.
 */
const getSucursalNombre = (item: any) => {
  const candidates = [item?.nombre, item?.Nombre, item?.descripcion, item?.Description, item?.rnc]

  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null) continue

    const normalized = String(candidate).trim()

    if (normalized.length > 0) return normalized
  }

  return 'Sucursal'
}

/**
 * Normaliza una lista de sucursales para alimentar el selector del formulario.
 * @param raw Respuesta cruda del endpoint de sucursales.
 * @param infoUser Información del usuario usada como respaldo de contexto.
 * @returns Lista deduplicada y lista para pintar en el dropdown.
 */
const normalizeSucursales = (raw: any, infoUser: any): SucursalOption[] => {
  const source = Array.isArray(raw) ? raw : []
  const principalId = String(infoUser?.empresaId ?? '').trim()
  const principalNombre = String(infoUser?.empresaName ?? infoUser?.empresa ?? infoUser?.nombreEmpresa ?? 'Sucursal principal').trim()

  const principalOption = principalId
    ? { id: principalId, nombre: principalNombre || 'Sucursal principal', isPrincipal: true }
    : null

  const normalized = source
    .map(item => ({ id: getSucursalId(item), nombre: getSucursalNombre(item) }))
    .filter(item => item.id.length > 0)

  const hasPrincipalFromBackend = normalized.some(item => item.id === principalId)

  const withPrincipal = principalOption && !hasPrincipalFromBackend
    ? [...normalized, principalOption]
    : normalized

  return Array.from(new Map(withPrincipal.map(item => [item.id, item])).values())
}

/**
 * Infiere la duración estándar de un slot a partir de la grilla horaria de la mesa.
 */
const inferSlotDurationMinutes = (slots: Date[]) => {
  if (slots.length < 2) return 120

  const sorted = [...slots].sort((a, b) => a.getTime() - b.getTime())

  const diffs = sorted
    .slice(1)
    .map((slot, index) => Math.floor((slot.getTime() - sorted[index].getTime()) / 60000))
    .filter(diff => diff > 0)

  if (diffs.length === 0) return 120

  return Math.min(...diffs)
}

/**
 * Compara dos fechas por hora y minuto.
 * @param a Fecha A.
 * @param b Fecha B.
 * @returns `true` cuando ambas comparten la misma hora:minuto.
 */
const isSameHourMinute = (a: Date, b: Date) => {
  return a.getHours() === b.getHours() && a.getMinutes() === b.getMinutes()
}

/**
 * Evalúa si dos rangos de tiempo se traslapan.
 */
const hasTimeOverlap = (startA: Date, endA: Date, startB: Date, endB: Date) => {
  return startA.getTime() <= endB.getTime() && startB.getTime() <= endA.getTime()
}

/**
 * Genera clave de fecha `yyyy-MM-dd` para indexar slots por día.
 * @param value Fecha a formatear.
 * @returns Clave de fecha normalizada.
 */
const formatDateKey = (value: Date) => {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/**
 * Obtiene el rango completo del día para reservas `allDay` según slots de mesa.
 * @param date Día base de la reservación.
 * @param availableTimes Slots disponibles para esa mesa y día.
 * @returns Rango `startDate/endDate` para reservar todo el día disponible.
 */
  const getAllDayRangeForMesa = (date: Date, availableTimes: Date[]) => {
    if (availableTimes.length > 0) {
      // Cuando existen horarios disponibles, usa el primer y el último slot del día.
      return {
        startDate: new Date(availableTimes[0]),
        endDate: new Date(availableTimes[availableTimes.length - 1])
      }
    }

    // Si no hay slots precargados, reserva el día completo como respaldo.
    const startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0)

    const endDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 0, 0)

    return { startDate, endDate }
  }

/**
 * Evita enviar `allDay=true` cuando la reservación tiene hora puntual.
 */
const resolvePayloadAllDay = (requestedAllDay: boolean, start: Date | string, end: Date | string) => {
  if (!requestedAllDay) return false

  const startDate = new Date(start)
  const endDate = new Date(end)

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return false

  const isStartOfDay = startDate.getHours() === 0 && startDate.getMinutes() === 0 && startDate.getSeconds() === 0
  const isEndOfDay = endDate.getHours() === 23 && endDate.getMinutes() >= 59

  return isStartOfDay && isEndOfDay
}

/**
 * Drawer usado para crear y editar reservaciones de restaurante.
 * @param props Props del sidebar tipadas con `AddEventSidebarType`.
 */
const AddEventSidebar = (props: AddEventSidebarType) => {
  const { setCurrentStep } = useTour()

  // Props
  const {
    calendars,
    calendarApi,
    handleDeleteEvent,
    handleSelectEvent,
    addEventSidebarOpen,
    handleAddEventSidebarToggle,
    onRefreshEvents,
    selectedSucursalId: selectedSucursalIdProp
  } = props

  const initialData: FormDataType = useMemo(() => ({
    title: '',
    StartDate: new Date(),
    EndDate: new Date(),
    description: '',
    EventType: 0,
    EventTypes: [{ id: 1, nombre: 'Terraza' }],
    allDay: false,
    QTY: 1,
    price: 0,
    Total: 0,
    articulo: 0
  }), [])

  const TimeAvalableInitialData: TimeAvailable = {
    IsDayAvaileable: false,
    TimeStart: new Date(),
    TimeEnd: new Date()
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  /**
   * Hook de consulta para ventana horaria y días habilitados de la empresa.
   */
  const TipoNegocios = JSON.parse(localStorage.getItem('TipoNegocio')!)

  const [Localidad, SetLocalidades] = useState({} as Localidades)
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)

  /**
   * Resuelve el id de zona de una mesa soportando variantes legacy del backend.
   * @param articulo Registro de mesa/artículo.
   * @returns Id de zona positivo o `0` si no se pudo resolver.
   */
  const resolveArticuloZonaId = useCallback((articulo: any) => {
    const candidates = [articulo?.localizacion, articulo?.Localizacion, articulo?.localizacionId, articulo?.zonaId]

    for (const candidate of candidates) {
      const parsed = Number(candidate)

      if (Number.isFinite(parsed) && parsed > 0) return parsed
    }

    return 0
  }, [])

  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [ValidationErrorMessage, setValidationErrorMessage] = useState('')
  const [AvailableTime, setAvailableTime] = useState<TimeAvailable>(TimeAvalableInitialData)
  const [MesaAvailableTimes, setMesaAvailableTimes] = useState<Date[]>([])
  const [mesaSlotDurationMinutes, setMesaSlotDurationMinutes] = useState(120)
  const disponibilidadCacheRef = useRef<Record<string, Date[]>>({})
  const outsideScheduleAlertOpenRef = useRef(false)
  const isHydratingFromEventRef = useRef(false)
  const userChangedSucursalRef = useRef(false)
  const hydrationKeyRef = useRef<string | null>(null)

  /**
   * Catálogo visible de sucursales y sucursal activa seleccionada por el usuario.
   */
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])

  const [selectedSucursalId, setSelectedSucursalId] = useState(() => {

    if (selectedSucursalIdProp !== undefined && selectedSucursalIdProp !== null) {
      return String(selectedSucursalIdProp)
    }

    if (infoUserEmpresaId !== undefined && infoUserEmpresaId !== null) {
      return String(infoUserEmpresaId)
    }

    return '0'
  })

  const selectedSucursalNumericId = Number(selectedSucursalId)

  const selectedEventSucursalId = Number(
    calendars.selectedEvent?.sucursalId ??
    calendars.selectedEvent?.extendedProps?.sucursalId ??
    calendars.selectedEvent?.empresaId ??
    calendars.selectedEvent?.empresaid ??
    0
  )

  // Keep local selectedSucursalId in sync with parent prop when provided
  useEffect(() => {
    if (userChangedSucursalRef.current) return
    if (selectedSucursalIdProp === undefined || selectedSucursalIdProp === null) return

    const normalized = String(selectedSucursalIdProp)

    if (normalized.length > 0) setSelectedSucursalId(normalized)
  }, [selectedSucursalIdProp])

  /**
   * Respaldo del evento seleccionado para no perder zona/mesa aunque el catálogo tarde en cargar.
   */
  const selectedEventFallback = useMemo(() => {
    const event = calendars.selectedEvent

    const zonaId = Number(event?.zonaId ?? event?.ZonaId ?? event?.extendedProps?.zonaId ?? event?.extendedProps?.ZonaId ?? 0)

    const zonaNombre = String(
      event?.zonaNombre ?? event?.ZonaNombre ?? event?.extendedProps?.zonaNombre ?? event?.extendedProps?.ZonaNombre ?? ''
    ).trim()

    const articuloId = Number(
      event?.articulo ?? event?.mesaId ?? event?.MesaId ?? event?.extendedProps?.articulo ?? event?.extendedProps?.mesaId ?? 0
    )

    const articuloNombre = String(
      event?.mesaNombre ?? event?.MesaNombre ?? event?.extendedProps?.mesaNombre ?? event?.extendedProps?.MesaNombre ?? ''
    ).trim()

    const fallback = {
      zona: zonaId > 0 ? { ID: zonaId, Nombre: zonaNombre || `Zona ${zonaId}`, isEnable: true } : null,
      articulo:
        articuloId > 0
          ? {
              id: articuloId,
              nombre: articuloNombre || `Mesa ${articuloId}`,
              localizacion: zonaId > 0 ? zonaId : undefined,
              zonaId: zonaId > 0 ? zonaId : undefined,
              cantidad: Number(event?.cantidadPersonas ?? event?.CantidadPersonas ?? event?.extendedProps?.cantidadPersonas ?? 1),
              precio: Number(event?.precio ?? event?.extendedProps?.precio ?? 0)
            }
          : null
    }

    /* console.log(' DEBUG selectedEventFallback:', {
      event_id: event?.id,
      zonaId,
      zonaNombre,
      articuloId,
      articuloNombre,
      fallback_zona: fallback.zona,
      fallback_articulo: fallback.articulo
    }) */

    return fallback
  }, [calendars.selectedEvent])

  /**
   * Colección de zonas habilitadas para reservar.
   *
   * Se respeta el catálogo del backend cuando llega, pero se inyecta la zona del evento
   * en edición si aún no existe en la respuesta para no perder la selección al hidratar.
   *
   * Importante: el filtro es consciente de la `sucursal` seleccionada. Si la zona del
   * evento pertenece a otra sucursal, no se inyectará en la lista para evitar mezclar
   * zonas de distintas sucursales. Esto mantiene consistencia entre la sucursal activa
   * y las zonas/mesas mostradas en el formulario.
   */
  const availableLocalidades = useMemo(() => {
    const localidades = Localidad.localidad ?? []
    const showAllSucursales = Number(selectedSucursalId) === 0

    const normalized = localidades.filter(localidad => {
      const rawStatus = localidad?.isEnable ?? localidad?.IsEnable
      const localidadAny = localidad as any

      if (!showAllSucursales) {
        const rawSucursalId =
          localidadAny?.sucursalid ??
          localidadAny?.SucursalId ??
          localidadAny?.empresaid ??
          localidadAny?.empresaId ??
          localidadAny?.EmpresaId ??
          localidadAny?.rnc

        if (rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0) {
          if (String(rawSucursalId) !== String(selectedSucursalId)) return false
        }
      }

      if (typeof rawStatus === 'boolean') return rawStatus
      if (typeof rawStatus === 'number') return rawStatus === 1
      if (typeof rawStatus === 'string') return rawStatus.toLowerCase() === 'true' || rawStatus === '1'

      return true
    })

    if (!selectedEventFallback.zona) return normalized

    if (selectedSucursalNumericId > 0 && selectedEventSucursalId > 0 && selectedEventSucursalId !== selectedSucursalNumericId) {
      return normalized
    }

    const exists = normalized.some(localidad => Number(localidad.ID) === Number(selectedEventFallback.zona?.ID))

    return exists ? normalized : [selectedEventFallback.zona, ...normalized]
  }, [Localidad.localidad, selectedSucursalId, selectedEventFallback.zona, selectedSucursalNumericId, selectedEventSucursalId])


  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones
  const infoUserEmpresaId = InfoUser?.empresaId
  const infoUserEmpresaName = InfoUser?.empresaName ?? InfoUser?.empresa ?? InfoUser?.nombreEmpresa

  const selectedSucursalIsPrincipal = selectedSucursalId !== '0' && String(selectedSucursalId) === String(infoUserEmpresaId)

  const defaultSucursalId = useMemo(() => {
    if (selectedSucursalIdProp !== undefined && selectedSucursalIdProp !== null) {
      return String(selectedSucursalIdProp)
    }

    if (infoUserEmpresaId !== undefined && infoUserEmpresaId !== null) {
      return String(infoUserEmpresaId)
    }

    return '0'
  }, [selectedSucursalIdProp, infoUserEmpresaId])

  const selectedSucursalRequest = useMemo(() => {
    if (selectedSucursalIsPrincipal) return InfoUser.empresaId
    if (selectedSucursalNumericId > 0) return { empresaId: InfoUser.empresaId, sucursalId: selectedSucursalNumericId }

    return InfoUser.empresaId
  }, [selectedSucursalIsPrincipal, selectedSucursalNumericId, InfoUser.empresaId])

  const mesaAvailabilityRequest = useMemo(() => {
    return {
      empresaId: InfoUser.empresaId,
      sucursalId: selectedSucursalNumericId > 0 ? selectedSucursalNumericId : InfoUser.empresaId
    }
  }, [InfoUser.empresaId, selectedSucursalNumericId])

  /**
   * Hook de consulta para localidades, filtrando por sucursal cuando está disponible.
   */
  const DataRequest: any = UseFidelizacionHook(
    GetLocalida,
    selectedSucursalRequest
  )

  /**
   * Hook de consulta para disponibilidad, reutilizando sucursal cuando existe.
   */
  const DisponibilidadRequest: any = UseFidelizacionHook(
    GetDisponibilidad,
    selectedSucursalRequest
  )

  /**
   * Hook de consulta para mesas disponibles por negocio.
   */
  const ArticulosRequest: any = UseFidelizacionHook(
    GetReservaciones_Disponibles,
    selectedSucursalRequest
  )

  /**
   * Hook derivado de mesas filtradas por la zona seleccionada en el formulario.
   * Incluye siempre el artículo actual de la reserva (si está en edición) aunque no esté en disponibles.
   */
  const filteredArticulos = useMemo(() => {
    const selectedZonaId = Number(formData.EventType)
    const articulosCatalogo = (ArticulosRequest.data as Articulos)?.articulos ?? []
    const currentArticuloId = Number(selectedEventFallback.articulo?.id ?? calendars.selectedEvent?.articulo ?? 0)

    if (selectedZonaId <= 0) {
      /* console.log(' DEBUG filteredArticulos - zona no seleccionada, retorna vacío') */

      return []
    }

    const filtered = articulosCatalogo.filter(articulo => {
      const articuloZonaId = resolveArticuloZonaId(articulo)

      // Filter by zona first
      if (!(articuloZonaId === selectedZonaId || Number(articulo.id) === currentArticuloId)) return false

      // Additionally, ensure articulo belongs to selected sucursal when possible
      const articuloAny = articulo as any

      const articuloSucursal =
        articuloAny?.sucursalId ?? articuloAny?.SucursalId ?? articuloAny?.empresaid ?? articuloAny?.empresaId ?? null

      if (selectedSucursalNumericId > 0) {
        if (articuloSucursal !== undefined && articuloSucursal !== null && String(articuloSucursal).trim().length > 0) {
          return Number(String(articuloSucursal)) === Number(selectedSucursalNumericId)
        }

        // If articulo has no sucursal info, assume it belongs to main empresa only
        return Number(InfoUser.empresaId) === Number(selectedSucursalNumericId)
      }

      return true
    })

    /* console.log(' DEBUG filteredArticulos:', {
      selectedZonaId,
      articulosCatalogo_count: articulosCatalogo.length,
      currentArticuloId,
      filtered_count: filtered.length,
      fallback_articulo_id: selectedEventFallback.articulo?.id,
      fallback_articulo_nombre: selectedEventFallback.articulo?.nombre,
      hasCurrentInFiltered: filtered.some(x => Number(x.id) === currentArticuloId)
    }) */

    if (!selectedEventFallback.articulo) {
      /* console.log(' DEBUG filteredArticulos - sin respaldo, retorna:', filtered) */

      return filtered
    }

    if (selectedSucursalNumericId > 0 && selectedEventSucursalId > 0 && selectedEventSucursalId !== selectedSucursalNumericId) {
      return filtered
    }

    const hasCurrentArticulo = filtered.some(articulo => Number(articulo.id) === currentArticuloId)

    const result = hasCurrentArticulo ? filtered : [selectedEventFallback.articulo, ...filtered]

    /* console.log(' DEBUG filteredArticulos - con respaldo, retorna:', {
      result_count: result.length,
      incluye_respaldo: !hasCurrentArticulo,
      articulos: result.map(x => ({ id: x.id, nombre: x.nombre }))
    }) */

    return result
  }, [ArticulosRequest.data, formData.EventType, calendars.selectedEvent?.articulo, resolveArticuloZonaId, selectedEventFallback.articulo, InfoUser.empresaId, selectedSucursalNumericId, selectedEventSucursalId])

  useEffect(() => {
    let isMounted = true

    const loadLocalidades = async () => {
      if (selectedSucursalNumericId > 0) {
        SetLocalidades(DataRequest.data as Localidades)

        return
      }

      const sucursalIds = Array.from(
        new Set(
          sucursales
            .map((sucursal: any) => Number(sucursal?.empresaId ?? sucursal?.EmpresaId ?? 0))
            .filter((id: number) => Number.isFinite(id) && id > 0)
        )
      )

      if (sucursalIds.length === 0) {
        SetLocalidades(DataRequest.data as Localidades)

        return
      }

      try {
        const responses = await Promise.all(
          sucursalIds.map(async sucursalId => {
            const response = await GetLocalida({ empresaId: infoUserEmpresaId, sucursalId })

            return Array.isArray((response as Localidades)?.localidad) ? (response as Localidades).localidad : []
          })
        )

        if (!isMounted) return

        const mergedLocalidades = Array.from(
          new Map(
            responses
              .flat()
              .filter((localidad: any) => localidad && Number(localidad?.ID) > 0)
              .map((localidad: any) => [Number(localidad.ID), localidad])
          ).values()
        )

        SetLocalidades({ localidad: mergedLocalidades })
      } catch {
        if (!isMounted) return

        SetLocalidades(DataRequest.data as Localidades)
      }
    }

    void loadLocalidades()

    return () => {
      isMounted = false
    }
  }, [DataRequest.data, SetLocalidades, infoUserEmpresaId, selectedSucursalNumericId, sucursales])

  /**
   * Carga sucursales activas para forzar selección previa antes de zona.
   *
   * El formulario no habilita zona ni mesa hasta que exista una sucursal
   * válida seleccionada, de acuerdo con el contrato backend actualizado.
   */
  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: infoUserEmpresaId })

        if (!isMounted) return

        setSucursales(normalizeSucursales(response, { empresaId: infoUserEmpresaId, empresaName: infoUserEmpresaName }))
      } catch {
        if (!isMounted) return

        setSucursales(normalizeSucursales([], { empresaId: infoUserEmpresaId, empresaName: infoUserEmpresaName }))
      }
    }

    void loadSucursales()

    return () => {
      isMounted = false
    }
  }, [infoUserEmpresaId, infoUserEmpresaName])

  /**
   * Mantiene consistente el estado del formulario cuando cambian las zonas activas.
   *
   * El ref de hidratación ahora se consume DESPUÉS del guard de localidades vacías,
   * evitando que el efecto resetee EventType cuando las localidades todavía no han cargado
   * y luego no hay ref para proteger el valor recién hidratado.
   *
   * Flujo correcto:
   * 1) Si localidades aún no cargaron → salir sin consumir el ref.
   * 2) Si está en hidratación inicial → consumir ref y salir sin resetear.
   * 3) Si la zona seleccionada ya no está disponible → resetear.
   */
  useEffect(() => {
    if (!addEventSidebarOpen) {
      isHydratingFromEventRef.current = false

      return
    }

    // Espera a que carguen las localidades antes de validar o consumir el ref.
    // Esto evita que el ref se consuma en falso cuando GetLocalida aún no respondió.
    if (availableLocalidades.length === 0) {
      return
    }

    // Con datos ya disponibles, protege la hidratación inicial desde un evento existente.
    if (isHydratingFromEventRef.current) {
      isHydratingFromEventRef.current = false

      return
    }

    const hasSelectedLocalidad = availableLocalidades.some(localidad => Number(localidad.ID) === Number(formData.EventType))

    if (formData.EventType !== 0 && !hasSelectedLocalidad) {
      /* console.log(' DEBUG validation - resetea EventType porque zona no encontrada', {
        formData_EventType: formData.EventType,
        availableLocalidades_ids: availableLocalidades.map(x => x.ID),
        hasSelectedLocalidad
      }) */
      setFormData(prev => ({
        ...prev,
        EventType: 0,
        articulo: 0,
        QTY: 1,
        price: 0
      }))
      SetVisibleTrueAlert(false)
      SetVisibleFalseAlert(false)
      setValidationErrorMessage('')
    }
  }, [addEventSidebarOpen, availableLocalidades, formData.EventType])

  /**
   * Fecha seleccionada normalizada y llave de día usada para caché de disponibilidad.
   */
  const selectedStartDate = useMemo(() => new Date(formData.StartDate), [formData.StartDate])
  const selectedDayKey = useMemo(() => formatDateKey(selectedStartDate), [selectedStartDate])

  /**
   * Inicio del día de la fecha seleccionada para parsear slots horarios.
   */
  const selectedDayDate = useMemo(() => {
    const [year, month, day] = selectedDayKey.split('-').map(Number)

    return new Date(year, month - 1, day, 0, 0, 0, 0)
  }, [selectedDayKey])

  /**
   * Hook derivado con la ventana horaria habilitada de la empresa para el día seleccionado.
   */
  const selectedBusinessWindow = useMemo(() => {
    return getBusinessWindow((DisponibilidadRequest.data as DisponibilidadConfig) ?? null, selectedDayDate)
  }, [DisponibilidadRequest.data, selectedDayDate])

  /**
   * Carga y cachea horarios de mesa disponibles para el día/mesa seleccionados.
   */
  useEffect(() => {
    const loadMesaAvailability = async () => {
      if (!addEventSidebarOpen || Number(formData.articulo) <= 0) {
        setMesaAvailableTimes([])

        return
      }

      const cacheKey = `${Number(formData.articulo)}-${selectedDayKey}`
      const cachedSlots = disponibilidadCacheRef.current[cacheKey]

      if (cachedSlots) {
        setMesaAvailableTimes(cachedSlots)

        return
      }

      try {
        let response: any = null

        try {
          const requestPayload = {
            ...mesaAvailabilityRequest
          }

          /* console.debug('Attempting GetAllHorarioDisponible for mesa', Number(formData.articulo), 'with', requestPayload) */

          response = await GetAllHorarioDisponibleMesa(
            requestPayload,
            Number(formData.articulo)
          )

          /* console.debug('GetAllHorarioDisponible response raw:', response) */
        } catch (err) {
          /* console.debug('GetAllHorarioDisponible failed:', err) */
          response = null
        }

        let horarios: any[] = []

        if (response) {
          if (Array.isArray(response)) horarios = response
          else if (Array.isArray(response.horarioDisponible)) horarios = response.horarioDisponible
          else if (Array.isArray(response?.data)) horarios = response.data
        }

        if (!horarios || horarios.length === 0) {
          try {
            const fallback: any = await GetMesaDisponible(mesaAvailabilityRequest, Number(formData.articulo))

            horarios = fallback?.horarioDisponible ?? (Array.isArray(fallback) ? fallback : [])
          } catch (err) {
            horarios = []
          }
        }

        const allSlots = horarios
          .map((item: any) => parseSlotDate(String(item?.Hora ?? ''), selectedDayDate))
          .filter((item: Date | null): item is Date => item !== null)
          .filter((item: Date) => isSameDay(item, selectedDayDate))

        setMesaSlotDurationMinutes(inferSlotDurationMinutes(allSlots))

        const availableSlots = horarios
          .filter((item: any) => getMesaStatus(item) === 'D')
          .map((item: any) => parseSlotDate(String(item?.Hora ?? ''), selectedDayDate))
          .filter((item: Date | null): item is Date => item !== null)
          .filter((item: Date) => isSameDay(item, selectedDayDate))

        const currentSelected = new Date(formData.StartDate)
        const finalSlots = [...availableSlots]

        if (!finalSlots.some(slot => isSameHourMinute(slot, currentSelected))) {
          finalSlots.push(currentSelected)
        }

        const deduped = Array.from(new Map(finalSlots.map(slot => [slot.getTime(), slot])).values()).sort(
          (a, b) => a.getTime() - b.getTime()
        )

        disponibilidadCacheRef.current[cacheKey] = deduped
        setMesaAvailableTimes(deduped)
      } catch {
        setMesaAvailableTimes([])
        setMesaSlotDurationMinutes(120)
      }
    }

    loadMesaAvailability()
  }, [addEventSidebarOpen, formData.articulo, selectedDayKey, selectedDayDate, formData.StartDate, mesaAvailabilityRequest])

  /**
   * Recalcula hora fin cuando cambia el intervalo de la mesa o la hora de inicio.
   */
  useEffect(() => {
    if (formData.allDay) return

    const start = new Date(formData.StartDate)
    const expectedEnd = addMinutes(start, mesaSlotDurationMinutes)
    const currentEnd = new Date(formData.EndDate)

    if (Number.isNaN(start.getTime()) || Number.isNaN(expectedEnd.getTime()) || Number.isNaN(currentEnd.getTime())) return

    if (expectedEnd.getTime() !== currentEnd.getTime()) {
      setFormData(prev => ({ ...prev, EndDate: expectedEnd }))
    }
  }, [formData.StartDate, formData.EndDate, formData.allDay, mesaSlotDurationMinutes])

  // Refs
  const PickersComponent = forwardRef(({ ...props }: PickerProps, ref) => {
    return (
      <CustomTextField
        inputRef={ref}
        fullWidth
        {...props}
        label={props.label || ''}
        className='is-full'
        error={props.error}
      />
    )
  })

  // Hooks
  const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const { setValue, clearErrors, handleSubmit } = useForm({ defaultValues: { title: '' } })

  /**
   * Carga el formulario con el evento seleccionado cuando el drawer se abre en modo edición.
   *
   * Usa los campos canónicos `zonaId` y `mesaId` que CalendarWrapper normaliza
   * en refreshCalendarEvents. Se elimina `eventId` como fallback de zona porque son
   * conceptos distintos (eventId es el id del servicio/operador, no de la zona).
   */
  const resetToStoredValues = useCallback(() => {
    if (calendars.selectedEvent !== null) {
      isHydratingFromEventRef.current = true
      const event = calendars.selectedEvent
      const startDate = event?.start ? new Date(event.start) : new Date()
      const endDate = event?.end ? new Date(event.end) : startDate
      const articulosCatalogo = (ArticulosRequest.data as Articulos)?.articulos ?? []
      const articuloSeleccionado = articulosCatalogo.find(x => x.id == Number(event?.articulo))

      const selectedEventSucursal = String(
        event?.sucursalId ??
        event?.SucursalId ??
        event?.extendedProps?.sucursalId ??
        event?.empresaId ??
        event?.empresaid ??
        '0'
      )

      setSelectedSucursalId(selectedEventSucursal)
      userChangedSucursalRef.current = false

      setValue('title', event?.title || '')

      // DEBUG: Inspecciona shape del evento antes de mapear
      /* console.log(' DEBUG resetToStoredValues - event raw:', {
        event_id: event?.id,
        event_zonaId: event?.zonaId,
        event_ZonaId: event?.ZonaId,
        event_eventId: event?.eventId,
        event_articulo: event?.articulo,
        event_mesaId: event?.mesaId,
        event_MesaId: event?.MesaId,
        event_precio: event?.precio,
        event_mesaNombre: event?.mesaNombre,
        event_zonaNombre: event?.zonaNombre,
        'event_extendedProps.zonaId': event?.extendedProps?.zonaId,
        'event_extendedProps.articulo': event?.extendedProps?.articulo,
        'event_extendedProps.precio': event?.extendedProps?.precio,
        allKeys: Object.keys(event || {})
      }) */

      // Prioriza mesaId (campo canónico de CalendarWrapper) sobre articulo.
      // Usa el primer valor > 0, no solo non-null/undefined, porque 0 es un valor falso pero válido.
      const resolvedArticulo = (() => {
        const candidates = [
          event?.mesaId,
          event?.MesaId,
          event?.articulo,
          event?.extendedProps?.mesaId,
          event?.extendedProps?.articulo
        ]

        const found = candidates.find(val => Number(val) > 0)

        return Number(found ?? 0)
      })()

      //  zonaId es el campo canónico. Usa el primer valor > 0.
      const resolvedZona = (() => {
        const candidates = [
          event?.zonaId,
          event?.ZonaId,
          event?.extendedProps?.zonaId,
          event?.extendedProps?.ZonaId
        ]

        const found = candidates.find(val => Number(val) > 0)

        return Number(found ?? 0)
      })()

      /* console.log(' DEBUG resetToStoredValues - resolved:', {
        resolvedArticulo,
        resolvedZona,
        articulosCatalogo_count: articulosCatalogo.length
      }) */

      setFormData({
        title: event?.title || '',
        StartDate: startDate,
        EndDate: endDate,
        description: event?.description ?? event?.extendedProps?.description ?? '',

        // Prefer explicit zona/mesa fields proporcionados por el backend.
        articulo: resolvedArticulo,
        EventType: resolvedZona,
        EventTypes: [{ id: 1, nombre: 'Terraza' }],
        allDay: resolvePayloadAllDay(Boolean(event?.allDay), startDate, endDate),

        // Cantidad de personas: 1) cantidadPersonas directo 2) extendedProps.cantidadPersonas 3) fallback 1
        QTY: Number(
          event?.cantidadPersonas ??
          event?.CantidadPersonas ??
          event?.extendedProps?.cantidadPersonas ??
          event?.extendedProps?.CantidadPersonas ??
          1
        ),

        // Precio: 1) precio directo del evento 2) extendedProps.precio 3) precio del articulo
        price: Number(event?.precio ?? event?.extendedProps?.precio ?? articuloSeleccionado?.precio ?? 0),
        Total: 0
      })
    }
  }, [ArticulosRequest.data, calendars.selectedEvent, setValue])

  /**
   * Limpia el estado del formulario para una nueva reservación de restaurante.
   */
  const resetToEmptyValues = useCallback(() => {
    const selectedStartDate = calendars.selectedEvent?.start ? new Date(calendars.selectedEvent.start) : new Date(initialData.StartDate)
    const selectedEndDate = calendars.selectedEvent?.end ? new Date(calendars.selectedEvent.end) : selectedStartDate

    setFormData({
      ...initialData,
      StartDate: selectedStartDate,
      EndDate: selectedEndDate
    })
    SetVisibleFalseAlert(false)
    SetVisibleTrueAlert(false)
    setValidationErrorMessage('')
    setSelectedSucursalId(defaultSucursalId)
    userChangedSucursalRef.current = false
  }, [calendars.selectedEvent, defaultSucursalId, initialData])

  /**
   * Cierra el drawer y reinicia el estado temporal de la interfaz.
   */
  const handleSidebarClose = useCallback(async () => {
    setFormData(initialData)
    clearErrors()
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
    SetVisibleFalseAlert(false)
    SetVisibleTrueAlert(false)
    setValidationErrorMessage('')
    setSelectedSucursalId(defaultSucursalId)
    userChangedSucursalRef.current = false
    setCurrentStep(5)
  }, [clearErrors, defaultSucursalId, handleAddEventSidebarToggle, handleSelectEvent, initialData, setCurrentStep])

  /**
   * Elimina una reservación de restaurante usando el endpoint DeleteReservas.
   *
    * Flujo UX de popouts:
    * 1) Muestra confirmación "¿Estas seguro?" dentro del drawer.
    * 2) Si confirma, elimina y refresca el calendario.
    * 3) Muestra popout de éxito y luego cierra el drawer.
    *
    * Envía empresaid, reservationid y usuarioid al backend, remueve el evento del
    * calendario en memoria y luego ejecuta el refresco global para sincronizar la UI.
   */
  const handleDeleteButtonClick = async () => {
    const confirmDelete = await Swal.fire({
      target: getSwalTarget() ?? undefined,
      heightAuto: false,
      title: t?.Swal?.confirmacion ?? 'Confirmacion',
      text: t?.Swal?.estasSeguroEliminar ?? 'Estas seguro de eliminar esta reservacion?',
      icon: 'question',
      showCancelButton: true
    })

    if (!confirmDelete.isConfirmed) return

    if (calendars.selectedEvent) {
      const reservationId = parseInt(calendars.selectedEvent.id)

      const appUserId = Number(
        calendars.selectedEvent?.usuarioId ??
        calendars.selectedEvent?.extendedProps?.usuarioId ??
        InfoUser.usuarioid
      )

      await DeleteReservasRequest(InfoUser.empresaId, reservationId, appUserId)
      handleDeleteEvent(reservationId)
    }

    calendarApi.getEventById(calendars.selectedEvent.id).remove()
    await onRefreshEvents?.()

    // Notificar al usuario en app sobre la cancelación
    try {
      const clienteId = Number(
        calendars.selectedEvent?.usuarioId ??
        calendars.selectedEvent?.extendedProps?.usuarioId ??
        0
      )

      const nombreComercio = (() => {
        const principal = sucursales.find((sucursal: any) => {
          const isPrincipal =
            sucursal?.isPrincipal === true ||
            sucursal?.IsPrincipal === true

          const sucursalEmpresaId = Number(
            sucursal?.empresaId ??
            sucursal?.EmpresaId ??
            sucursal?.id ??
            sucursal?.ID ??
            0
          )

          return isPrincipal || sucursalEmpresaId === Number(InfoUser.empresaId)
        })

        return (
          principal?.nombre ??
          InfoUser.nombreEmpresa ??
          InfoUser.empresa ??
          InfoUser.empresaName ??
          'el comercio'
        )
      })()

      if (clienteId > 0) {
        await NotificationSendUser({
          empresaId: InfoUser.empresaId,
          usuarioId: clienteId,
          title: `Reserva Cancelada por el Comercio`,
          body: `Lo sentimos, tu reserva en ${nombreComercio} ha sido cancelada. Entra para reagendar.`,
          imageUrl: '',
          actionType: 'ReservationCancelled',
          reservationId: parseInt(calendars.selectedEvent.id)
        })
      }
    } catch (notificationError) {
      console.error('Error al enviar notificación de cancelación:', notificationError)
    }

    await Swal.fire({
      target: getSwalTarget() ?? undefined,
      heightAuto: false,
      text: t?.Swal?.reservacionEliminada ?? 'Reservacion eliminada correctamente',
      icon: 'success'
    })

    handleSidebarClose()
  }

  /**
   * Mantiene alineada la fecha final cuando la fecha inicial se mueve hacia adelante.
   */
  const handleStartDate = (date: Date) => {
    if (formData.allDay) return

    const nextStart = new Date(date)

    setFormData(prev => ({
      ...prev,
      StartDate: nextStart,
      EndDate: addMinutes(nextStart, mesaSlotDurationMinutes)
    }))
  }

  /**
   * Envía una nueva reservación de restaurante después de validar correctamente.
    *
    * Flujo UX de popout:
    * muestra éxito dentro del drawer antes de cerrarlo para que el usuario sí lo vea.
   */
  const handleCreate = async () => {
    if (selectedSucursalId === '0') {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarSucursalAntesElegirZona ?? 'Debes seleccionar una sucursal antes de elegir la zona.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    if (!selectedBusinessWindow) {
      setValidationErrorMessage(t?.Mensajes?.restauranteNoCuentaConServicioEsteDia ?? t?.Mensajes?.horarioFueraDeVentanaDisponible ?? 'El restaurante no cuenta con servicio este dia')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const params = {
      empresaid: InfoUser.empresaId,
      ...(selectedSucursalIsPrincipal ? {} : { SucursalId: selectedSucursalNumericId }),
      ZonaId: Number(formData.EventType),
      tipoNegocio: TipoNegocios,
      title: formData.title,
      Articulo: formData.articulo,
      startDate: FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      description: formData.description,
      EventType: formData.EventType,
      allDay: resolvePayloadAllDay(formData.allDay, formData.StartDate, formData.EndDate),
      QTY: formData.QTY,
      price: parseFloat(formData.price.toString() + '.00'),
      executed: false,
      isEnable: true,
      total: parseFloat(formData.price.toString() + '.00'),
      usuarioId: InfoUser.usuarioid,
      usuarioid: InfoUser.usuarioid
    }

    await CreateReservaciones_Espacio(params)

    calendarApi.refetchEvents()
    await onRefreshEvents?.()

    await Swal.fire({
      target: getSwalTarget() ?? undefined,
      heightAuto: false,
      text: t?.Swal?.reservacionCreada ?? 'Reservacion creada correctamente',
      icon: 'success'
    })

    handleSidebarClose()
  }

  /**
   * Actualiza una reservación existente sin crear un duplicado.
    *
    * Flujo UX de popout:
    * muestra éxito dentro del drawer antes de cerrarlo para mantener consistencia.
   */
  const handleUpdate = async () => {
    if (!calendars.selectedEvent) return

    if (selectedSucursalId === '0') {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarSucursalAntesElegirZona ?? 'Debes seleccionar una sucursal antes de elegir la zona.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    if (!selectedBusinessWindow) {
      setValidationErrorMessage(t?.Mensajes?.restauranteNoCuentaConServicioEsteDia ?? t?.Mensajes?.horarioFueraDeVentanaDisponible ?? 'El restaurante no cuenta con servicio este dia')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const params = {
      reservacionId: parseInt(calendars.selectedEvent.id),
      empresaId: InfoUser.empresaId,
      ...(selectedSucursalIsPrincipal ? {} : { SucursalId: selectedSucursalNumericId }),
      ZonaId: Number(formData.EventType),
      tipoNegocio: TipoNegocios,
      title: formData.title,
      Articulo: formData.articulo,
      startDate: FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      description: formData.description,
      EventType: formData.EventType.toString(),
      allDay: resolvePayloadAllDay(formData.allDay, formData.StartDate, formData.EndDate),
      QTY: formData.QTY,
      price: parseFloat(formData.price.toString() + '.00'),
      executed: false,
      isEnable: true,
      total: parseFloat(formData.price.toString() + '.00'),
      usuarioId: InfoUser.usuarioid,
      usuarioid: InfoUser.usuarioid
    }

    await UpdateReservacion_Personal(params)

    calendarApi.refetchEvents()
    await onRefreshEvents?.()

    await Swal.fire({
      target: getSwalTarget() ?? undefined,
      heightAuto: false,
      text: t?.Swal?.reservacionActualizada ?? 'Reservacion actualizada correctamente',
      icon: 'success'
    })

    handleSidebarClose()
  }

  /**
   * Ejecuta la validación de disponibilidad y luego crea/actualiza automáticamente si es válida.
   *
   * Flujo:
   * 1) Valida la disponibilidad de la reservación
   * 2) Si es válida, procede automáticamente a crear/actualizar
   * 3) Si no es válida, muestra el error y se queda en el form
   */
  const handleFormSubmit = async () => {
    // Ejecutar validación y obtener resultado
    const isValid = await performValidation()

    // Si es válido, proceder automáticamente
    if (isValid) {
      if (calendars.selectedEvent && calendars.selectedEvent.title.length) {
        await handleUpdate()
      } else {
        await handleCreate()
      }
    }

    // Si no es válido, se queda en el form mostrando el error
  }

  /**
    * Renderiza el pie de acciones usado por el formulario de reservación.
    *
    * Este footer se reutiliza en crear y editar, por eso usa etiquetas
    * traducidas desde diccionario para mantener consistencia de idioma.
   */
  const RenderSidebarFooter = () => {
    return (
      <div className='flex gap-4'>
        <Button variant='outlined' color='secondary' onClick={resetToEmptyValues}>
          {t?.DrawerAddReservaciones?.limpiar ?? 'Limpiar'}
        </Button>

        <Button type='submit' variant='contained'>
          {t?.DrawerAddReservaciones?.guardar ?? 'Guardar'}
        </Button>
      </div>
    )
  }

  const ScrollWrapper = isBelowSmScreen ? 'div' : PerfectScrollbar

  /**
   * Hidrata el formulario en cada apertura del drawer.
   *
   * En edición carga los valores del evento seleccionado.
   * En creación restablece el formulario sin sobrescribir la interacción actual.
   */
  useEffect(() => {
    if (!addEventSidebarOpen) {
      hydrationKeyRef.current = null

      return
    }

    const selectedEventId = Number.isFinite(Number(calendars.selectedEvent?.id)) && Number(calendars.selectedEvent?.id) > 0
      ? `edit-${Number(calendars.selectedEvent?.id)}`
      : 'create'

    if (hydrationKeyRef.current === selectedEventId) return

    if (selectedEventId !== 'create') {
      resetToStoredValues()
    } else {
      resetToEmptyValues()
    }

    hydrationKeyRef.current = selectedEventId
  }, [addEventSidebarOpen, calendars.selectedEvent, resetToStoredValues, resetToEmptyValues])

  /**
   * Restablece el lock del popout para evitar duplicados al reabrir el drawer.
   */
  useEffect(() => {
    if (!addEventSidebarOpen) {
      outsideScheduleAlertOpenRef.current = false
    }
  }, [addEventSidebarOpen])

  /**
   * En modo crear, bloquea el formulario cuando el día no tiene disponibilidad de empresa.
   */
  useEffect(() => {
    if (!addEventSidebarOpen) return
    if (DisponibilidadRequest.loading) return

    const isEditMode = Boolean(calendars.selectedEvent && calendars.selectedEvent.title?.length)

    if (isEditMode) return
    if (selectedBusinessWindow) return
    if (outsideScheduleAlertOpenRef.current) return

    outsideScheduleAlertOpenRef.current = true

    const showOutsideScheduleAlert = async () => {
      await Swal.fire({
        target: getSwalTarget() ?? undefined,
        heightAuto: false,
        title: t?.Swal?.confirmacion ?? 'Fuera de horario',
        text: t?.Mensajes?.restauranteNoCuentaConServicioEsteDia ?? 'El restaurante no cuenta con servicio este dia',
        icon: 'warning'
      })

      await handleSidebarClose()
    }

    void showOutsideScheduleAlert()
  }, [
    addEventSidebarOpen,
    DisponibilidadRequest.loading,
    calendars.selectedEvent,
    handleSidebarClose,
    selectedBusinessWindow,
    t?.Swal?.confirmacion,
    t?.Mensajes?.restauranteNoCuentaConServicioEsteDia
  ])

  /**
   * Actualiza la zona seleccionada y refresca las mesas disponibles.
   */
  const handleChangeLocalidad = (event: number) => {
    setFormData(prev => ({
      ...prev,
      EventType: Number(event),
      articulo: 0,
      QTY: 1,
      price: 0
    }))
    SetVisibleTrueAlert(false)
    SetVisibleFalseAlert(false)
    setValidationErrorMessage('')
  }

  /**
   * Actualiza sucursal y reinicia dependencias de zona/mesa.
   */
  const handleChangeSucursal = (event: string) => {
    setSelectedSucursalId(event)
    userChangedSucursalRef.current = true
    setFormData(prev => ({
      ...prev,
      EventType: 0,
      articulo: 0,
      QTY: 1,
      price: 0
    }))
    setMesaAvailableTimes([])
    SetVisibleTrueAlert(false)
    SetVisibleFalseAlert(false)
    setValidationErrorMessage('')

    // User explicitly changed sucursal, so next availableLocalidades update should validate
    isHydratingFromEventRef.current = false
  }

  /**
   * Actualiza la mesa seleccionada y su precio derivado.
   */
  const handlerChangeArticulo = (event: any) => {
    const Articulovalues = filteredArticulos.find(x => x.id == Number(event))

    setFormData(prev => ({ ...prev, articulo: Number(event), QTY: 1, price: Number(Articulovalues?.precio) }))
    SetVisibleTrueAlert(false)
    SetVisibleFalseAlert(false)
    setValidationErrorMessage('')
  }

  /**
   * Renderiza mensajes de validación para las comprobaciones de disponibilidad.
   */
  const alert = () => {
    if (VisibleFalseAlert) {
      return <Alert severity='error'>{ValidationErrorMessage || t?.Mensajes?.reservacionNoDisponible || 'Reservacion no Disponible'}</Alert>
    } else if (VisibleTrueAlert) {
      return <Alert severity='success'>{t?.Mensajes?.reservacionDisponible || 'Reservacion Disponible'}</Alert>
    }
  }

  /**
   * Muestra la siguiente ventana disponible cuando el horario seleccionado no es válido.
   */
  const availability = () => {

    if (VisibleFalseAlert) {
      return (
        <Typography>
          <p style={{ color: 'red' }}>
            {(t?.Mensajes?.horarioDisponibleDe || 'Horario Disponible de:')} {formatHourAmPm(AvailableTime.TimeStart)} {(t?.Mensajes?.hasta || 'a')} {formatHourAmPm(AvailableTime.TimeEnd)}
          </p>
        </Typography>
      )
    }
  }

  /**
   * Normaliza una fecha al formato que esperan los endpoints de reservación.
   */
  const FormateDate = (fecha: Date) => {
    const dateObj = new Date(fecha)

    const year = dateObj.getFullYear()
    const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    const day = String(dateObj.getDate()).padStart(2, '0')
    const hour = String(dateObj.getHours()).padStart(2, '0')
    const minutes = String(dateObj.getMinutes()).padStart(2, '0')

    return `${year}-${month}-${day} ${hour}:${minutes}`
  }

  /**
   * Formatea horas a 12h con minutos de dos dígitos y sufijo am/pm.
   */
  const formatHourAmPm = (date: Date) => {
    const hours = date.getHours()
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const suffix = hours >= 12 ? 'pm' : 'am'
    const normalizedHour = hours % 12 || 12

    return `${normalizedHour}:${minutes} ${suffix}`
  }

  /**
   * Valida si la mesa y el rango horario seleccionados están disponibles.
   *
   * Retorna true si la validación fue exitosa, false si hay conflicto.
   *
   * En modo edición envía el Id real para que backend excluya su propio registro.
   * En modo creación envía Id en 0 según contrato backend.
   */
  const performValidation = async (): Promise<boolean> => {
    if (selectedSucursalId === '0') {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarSucursalValida ?? 'Debes seleccionar una sucursal antes de validar la reservacion.')
      SetVisibleTrueAlert(false)
      SetVisibleFalseAlert(true)

      return false
    }

    // En edición, el Id real se conserva para que el backend excluya el mismo registro.
    const isEditMode = Boolean(calendars.selectedEvent && calendars.selectedEvent.title?.length)
    const selectedEventId = calendars.selectedEvent?.id
    const parsedSelectedId = Number(selectedEventId)

    if (isEditMode && (!Number.isFinite(parsedSelectedId) || parsedSelectedId <= 0)) {
      setValidationErrorMessage(t?.Mensajes?.errorIntegracionIdInvalido || 'Error de integracion: Id faltante o invalido en modo edicion.')
      SetVisibleTrueAlert(false)
      SetVisibleFalseAlert(true)

      return false
    }

    const reservationId = isEditMode ? parsedSelectedId : 0

    const params = {
      Id: reservationId,
      Empresaid: InfoUser.empresaId,
      ...(selectedSucursalIsPrincipal ? {} : { SucursalId: selectedSucursalNumericId }),
      Articulo: formData.articulo,
      StartDate: FormateDate(formData.StartDate),
      EndDate: FormateDate(formData.EndDate),
      EventTypeBool: Number(formData.EventType),
      ZonaId: Number(formData.EventType),
      usuarioid: InfoUser.usuarioid,
      tipoNegocio: TipoNegocios,
      OperarioId: null
    }

    const resp: any = await ValidReservacion(params)

    const isDisponible =
      resp?.disponible === true ||
      resp?.disponible === 1 ||
      resp?.disponible === '1' ||
      String(resp?.disponible).toLowerCase() === 'true'

    const currentStart = new Date(formData.StartDate)
    const currentEnd = new Date(formData.EndDate)
    const currentMesaId = Number(formData.articulo)
    const currentZonaId = Number(formData.EventType)

    const localConflict = (calendars.allEvents ?? []).some((event: any) => {
      const eventReservationId = Number(event?.id)

      // En edición se excluye la misma reservación para evitar autocolisión.
      if (eventReservationId === reservationId) return false

      const eventMesaId = Number(event?.articulo ?? event?.extendedProps?.articulo ?? 0)

      const eventZonaId = Number(
        event?.zonaId ??
        event?.extendedProps?.zonaId ??
        event?.eventId ??
        event?.extendedProps?.eventId ??
        0
      )

      if (eventMesaId <= 0 || eventZonaId <= 0) return false
      if (eventMesaId !== currentMesaId || eventZonaId !== currentZonaId) return false

      const eventStart = event?.start ? new Date(event.start) : null
      const eventEnd = event?.end ? new Date(event.end) : eventStart

      if (eventStart === null || eventEnd === null) return false

      return hasTimeOverlap(currentStart, currentEnd, eventStart, eventEnd)
    })

    const selectedEventStart = calendars.selectedEvent?.start ? new Date(calendars.selectedEvent.start) : null
    const selectedEventEnd = calendars.selectedEvent?.end ? new Date(calendars.selectedEvent.end) : selectedEventStart

    // Si el usuario no cambió el slot original, se permite continuar aunque el backend marque ocupado.
    const matchesOriginalEditSlot =
      isEditMode &&
      selectedEventStart !== null &&
      selectedEventEnd !== null &&
      selectedEventStart.getTime() === new Date(formData.StartDate).getTime() &&
      selectedEventEnd.getTime() === new Date(formData.EndDate).getTime() &&
      Number(calendars.selectedEvent?.articulo ?? 0) === Number(formData.articulo)

    if ((isDisponible && !localConflict) || matchesOriginalEditSlot) {
      setValidationErrorMessage('')
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)

      return true
    }

    if (!isDisponible || localConflict) {
      setValidationErrorMessage(
        localConflict
          ? (t?.Mensajes?.yaExisteReservacionZonaMesaHorario ?? 'Ya existe una reservacion para esa zona, mesa y horario.')
          : (resp?.message || t?.Mensajes?.reservacionNoDisponible || 'Reservacion no Disponible')
      )

      if (resp?.timeAvailable?.timeStart && resp?.timeAvailable?.timeEnd) {
        setAvailableTime({
          ...AvailableTime,
          TimeStart: new Date(resp.timeAvailable.timeStart),
          TimeEnd: new Date(resp.timeAvailable.timeEnd),
          IsDayAvaileable: resp.timeAvailable.isDayAvaileable
        })
      }

      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return false
    }

    return false
  }

  return (
    <Drawer
      anchor='right'
      open={addEventSidebarOpen}
      onClose={handleSidebarClose}
      ModalProps={{ keepMounted: true }}
      PaperProps={{ id: 'reservaciones-calendar-drawer' }}
      sx={{ '& .MuiDrawer-paper': { width: ['100%', 400] } }}
    >
      <Box className='flex justify-between items-center sidebar-header plb-5 pli-6 border-be'>
        <Typography variant='h5'>
          {calendars.selectedEvent && calendars.selectedEvent.title.length ? (t?.DrawerAddReservaciones?.editarReservacion ?? 'Editar Reservacion') : (t?.DrawerAddReservaciones?.agregarReservacion ?? 'Agregar Reservacion')}
        </Typography>
        {calendars.selectedEvent && calendars.selectedEvent.title.length ? (
          <Box className='flex items-center' sx={{ gap: calendars.selectedEvent !== null ? 1 : 0 }}>
            <IconButton size='small' onClick={handleDeleteButtonClick}>
              <i className='tabler-trash text-xl text-textPrimary' />
            </IconButton>
            <IconButton size='small' onClick={handleSidebarClose}>
              <i className='tabler-x text-xl text-textPrimary' />
            </IconButton>
          </Box>
        ) : (
          <IconButton size='small' onClick={handleSidebarClose}>
            <i className='tabler-x text-xl text-textPrimary' />
          </IconButton>
        )}
      </Box>
      <ScrollWrapper
        {...(isBelowSmScreen
          ? { className: 'bs-full overflow-y-auto overflow-x-hidden' }
          : { options: { wheelPropagation: false, suppressScrollX: true } })}
      >
        <Box className='sidebar-body plb-5 pli-6 step-5'>
          <form onSubmit={handleSubmit(handleFormSubmit)} autoComplete='off' className='flex flex-col gap-6'>
                  <CustomTextField
                    fullWidth
                    id='country'
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    label={t?.DrawerAddReservaciones?.titulo ?? 'Titulo'}
                    inputProps={{ placeholder: t?.DrawerAddReservaciones?.reservaPlaceholder ?? 'Reserva..' }}
                  />
            <CustomTextField
              select
              fullWidth
              id='sucursal'
              value={selectedSucursalId}
              onChange={e => handleChangeSucursal(String(e.target.value))}
              label={t?.DrawerAddReservaciones?.sucursal ?? 'Sucursal'}
              inputProps={{ placeholder: t?.DrawerAddReservaciones?.seleccionaSucursal ?? 'Selecciona una sucursal' }}
            >
              <MenuItem value='0'>{t?.DrawerAddReservaciones?.seleccionaSucursal ?? 'Selecciona una sucursal'}</MenuItem>
              {sucursales.map(sucursal => (
                <MenuItem key={sucursal.id} value={sucursal.id}>
                  {sucursal.nombre}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              select
              fullWidth
              id='country'
              value={formData.EventType}
              onChange={e => handleChangeLocalidad(Number(e.target.value))}
              disabled={selectedSucursalId === '0'}
              label={t?.DrawerAddReservaciones?.zona ?? 'Zona'}
              inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              <MenuItem value={0}>
                {t?.DrawerAddReservaciones?.seleccionaZona ?? 'Selecciona una zona'}
              </MenuItem>
              {availableLocalidades.map(x => (
                <MenuItem key={x.ID} value={Number(x.ID)}>
                  {x.Nombre}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              label={t?.DrawerAddReservaciones?.mesa ?? t?.DrawerAddReservaciones?.mesasAsignadasObligatorio ?? 'Mesas Asignadas (Obligatorio)'}
              fullWidth
              required={true}
              select
              disabled={selectedSucursalId === '0' || formData.EventType == 0}
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
              value={formData.articulo}
              onChange={e => {
                handlerChangeArticulo(e.target.value)
              }}
            >
              <MenuItem value={0}>
                {t?.DrawerAddReservaciones?.seleccionaMesa ?? 'Selecciona una mesa'}
              </MenuItem>
              {filteredArticulos.length === 0 ? (
                <MenuItem value={0} disabled>
                  {t?.DrawerAddReservaciones?.noHayMesasDisponibles ?? 'No hay mesas disponibles'}
                </MenuItem>
              ) : (
                filteredArticulos.map(x => (
                  <MenuItem key={x.id} value={x.id}>
                    {x.nombre}
                  </MenuItem>
                ))
              )}
            </CustomTextField>
            <AppReactDatepicker
              selectsStart
              id='event-start-date'
              endDate={formData.EndDate as EventDateType}
              selected={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              filterDate={(date: Date) => Boolean(getBusinessWindow((DisponibilidadRequest.data as DisponibilidadConfig) ?? null, date))}
              includeTimes={MesaAvailableTimes}
              filterTime={(time: Date) => {
                if (Number(formData.articulo) <= 0) return true
                if (MesaAvailableTimes.length === 0) return false

                return MesaAvailableTimes.some(slot => isSameHourMinute(slot, new Date(time)))
              }}
              minTime={MesaAvailableTimes[0]}
              maxTime={MesaAvailableTimes[MesaAvailableTimes.length - 1]}
              showTimeSelect={!formData.allDay || Boolean(calendars.selectedEvent && calendars.selectedEvent.title?.length)}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd HH:mm'}
              customInput={<PickersComponent label={t?.DrawerAddReservaciones?.seleccionarFecha ?? 'Seleccionar Fecha'} registername='startDate' />}
              onChange={(date: Date) => {
                const nextStart = new Date(date)
                const nextEnd = formData.allDay ? new Date(nextStart) : addMinutes(nextStart, mesaSlotDurationMinutes)

                setFormData({ ...formData, StartDate: nextStart, EndDate: nextEnd })
                SetVisibleTrueAlert(false)
                SetVisibleFalseAlert(false)
                setValidationErrorMessage('')
              }}
              onSelect={handleStartDate}
            />

            {availability()}

            {alert()}
            <FormControl>
              <FormControlLabel
                label={t?.DrawerAddReservaciones?.reservarTodoElDiaDisponible ?? 'Reservar todo el dia disponible'}
                control={
                  <Switch
                    checked={formData.allDay}
                    onChange={e => {
                      const allDay = e.target.checked

                      if (allDay) {
                        // El switch de día completo se traduce al rango completo disponible de la mesa.
                        const range = getAllDayRangeForMesa(new Date(formData.StartDate), MesaAvailableTimes)

                        setFormData({
                          ...formData,
                          allDay,
                          StartDate: range.startDate,
                          EndDate: range.endDate
                        })
                      } else {
                        setFormData({ ...formData, allDay })
                      }

                      SetVisibleTrueAlert(false)
                      SetVisibleFalseAlert(false)
                      setValidationErrorMessage('')
                    }}
                  />
                }
              />
            </FormControl>

            {/* <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
              <div className='flex flex-col gap-2'>
              <Typography> Cantidad de Articulos Disponibles: {MaxValue}</Typography>
                  <CustomNumberInput
                  id='country'
                  required={true}
                  max={MaxValue}
                  value={formData.QTY}
                  onChange={(event, value) => { setFormData({ ...formData, QTY: Number(value)}) } }
                  placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY}>
                  </CustomNumberInput>
                </div>
                <div className='flex flex-col gap-2'>
                  <Typography>TOTAL</Typography>
                  <CustomNumberInput
                    id='country'
                    disabled={true}
                    value={formData.price}
                    placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.price}
                    onChange={(event, value) => setFormData({ ...formData, price: Number(value) })}
                  >
                  </CustomNumberInput>
                </div>
            </div> */}

            <CustomTextField
              type='text'
              label={t?.DrawerAddReservaciones?.price ?? 'Precio'}
              disabled={true}
              value={formatNumberInput(formData.price)}
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.price}
            />

            <CustomTextField
              label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.Descripcion}
              rows={4}
              multiline
              fullWidth
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.Descripcion}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
            <div className='flex items-center'>
              <RenderSidebarFooter />
            </div>
          </form>
        </Box>
      </ScrollWrapper>
    </Drawer>
  )
}

export default AddEventSidebar
