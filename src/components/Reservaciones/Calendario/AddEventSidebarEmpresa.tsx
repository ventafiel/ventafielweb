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
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {
  CreateReservacion_Personal,
  DeleteReservasRequest,
  UpdateReservacion_Personal,
  ValidReservacion
} from '@/libs/ReservacionesApi/ReservacionesRequest'
import { NotificationSendUser } from '@/libs/Notifications/NotificationMain'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

import { Alert } from '@mui/material'
import { GetDisponibilidad, GetDisponibilidadServicioProfesional, GetService, GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { GetOperadoresFiltro } from '@/libs/ReservacionesApi/OperadoresRequest'
import { normalizeReservacionesSucursalOptions } from '../Configuracion/Localidades/sucursalContext'
import { useTour } from '@reactour/tour'
import Swal from 'sweetalert2'

const getSwalTarget = () => document.getElementById('reservaciones-calendar-drawer') as HTMLElement | null

interface PickerProps {
  label?: string
  error?: boolean
  registername?: string
}

/**
 * Estado local del formulario usado por el drawer de reservaciones de servicios con operadores.
 */
type TimeAvailable = {
  IsDayAvaileable: boolean
  TimeStart: Date
  TimeEnd: Date

}

type Servicios = {
  servicios?: { Id: number; Nombre: string; Duracion: number; Unidad?: string; Precio: number }[]
}

type Operadores = {
  operadores?: { OperadorId: number; Operador: string, ServicioId: number }[]
  operadoresFiltro?: { OperadorId: number; Operador: string, ServicioId: number }[]
}

type OperadorOption = {
  OperadorId?: number | string
  operadorId?: number | string
  id?: number | string
  Operador?: string
  operador?: string
  Nombre?: string
  ServicioId?: number | string
  servicioId?: number | string
  SucursalId?: number | string
  sucursalId?: number | string
}


/**
 * Valores del formulario para reservaciones de servicios con selección de operador.
 */
type FormDataType = {
  title: string
  StartDate: Date
  EndDate: Date
  description: string
  EventType: number
  Operador: number
  EventTypes: { id: number; nombre: string }[]
  allDay: boolean
  QTY: number
  price: number
  Total: number
  articulo: number
}

type DisponibilidadConfig = {
  horario?: any[]
  disponibilidad?: any[]
}

type AvailabilitySlot = {
  start: Date
  end: Date
}

type AvailabilityWindow = {
  start: Date
  end: Date
  slots?: AvailabilitySlot[]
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
 * Convierte una hora (HH:mm) en un Date sobre la fecha base recibida.
 * @param baseDate Fecha base que aporta año/mes/día.
 * @param rawTime Hora a parsear en formato HH:mm.
 * @returns Fecha completa con hora aplicada o `null` si no se puede parsear.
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
 * Obtiene la ventana horaria válida del servicio para un día específico.
 * @param config Configuración de disponibilidad/horario del backend.
 * @param date Día a evaluar.
 * @returns Rango `{ start, end }` o `null` cuando no hay disponibilidad para ese día.
 */
const getServiceWindow = (config: DisponibilidadConfig | null, date: Date) => {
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

const formatBackendDateTime = (fecha: Date) => {
  const dateObj = new Date(fecha)

  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')
  const hours = String(dateObj.getHours()).padStart(2, '0')
  const minutes = String(dateObj.getMinutes()).padStart(2, '0')
  const seconds = String(dateObj.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
}

const parseBackendDateTime = (value: any, baseDate?: Date) => {
  if (value instanceof Date) return new Date(value)

  if (typeof value === 'number' && Number.isFinite(value)) {
    const numericDate = new Date(value)

    return Number.isNaN(numericDate.getTime()) ? null : numericDate
  }

  if (typeof value !== 'string') return null

  const trimmed = value.trim()
  const dateTimeMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/)

  if (dateTimeMatch) {
    const [, year, month, day, hour = '0', minute = '0', second = '0'] = dateTimeMatch
    const parsed = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second))

    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  const timeMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/)

  if (timeMatch && baseDate) {
    const parsed = new Date(baseDate)

    parsed.setHours(Number(timeMatch[1]), Number(timeMatch[2]), Number(timeMatch[3] ?? '0'), 0)

    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  const fallback = new Date(trimmed)

  return Number.isNaN(fallback.getTime()) ? null : fallback
}

const getAvailabilityValue = (obj: any, keys: string[], baseDate?: Date) => {
  for (const key of keys) {
    const parsed = parseBackendDateTime(obj?.[key], baseDate)

    if (parsed) return parsed
  }

  return null
}

const normalizeAvailabilitySlots = (data: any, baseDate: Date) => {
  const slotCollections = [
    data?.slots,
    data?.Slots,
    data?.availableSlots,
    data?.AvailableSlots,
    data?.timeSlots,
    data?.TimeSlots
  ]

  const slotSource = slotCollections.find(Array.isArray)

  const buildSlot = (slot: any) => {
    const start = getAvailabilityValue(slot, ['start', 'Start', 'timeStart', 'TimeStart', 'inicio', 'Inicio', 'from', 'From'], baseDate)
    const end = getAvailabilityValue(slot, ['end', 'End', 'timeEnd', 'TimeEnd', 'fin', 'Fin', 'to', 'To'], baseDate)

    if (!start || !end) return null

    return { start, end }
  }

  if (Array.isArray(slotSource)) {
    return slotSource.map(buildSlot).filter(Boolean) as AvailabilitySlot[]
  }

  const singleRange = buildSlot(
    data?.timeAvailable ??
      data?.TimeAvailable ??
      data?.timeAvailability ??
      data?.TimeAvailability ??
      data
  )

  return singleRange ? [singleRange] : []
}

const getProfessionalServiceWindow = (config: any, date: Date): AvailabilityWindow | null => {
  const slots = normalizeAvailabilitySlots(config, date)

  if (!slots.length) return null

  const start = new Date(Math.min(...slots.map(slot => slot.start.getTime())))
  const end = new Date(Math.max(...slots.map(slot => slot.end.getTime())))

  return { start, end, slots }
}

const isTimeWithinAvailability = (time: Date, window?: AvailabilityWindow | null) => {
  if (!window) return false

  if (window.slots?.length) {
    return window.slots.some(slot => time >= slot.start && time <= slot.end)
  }

  return time >= window.start && time <= window.end
}

/**
 * Suma minutos a una fecha sin mutar la instancia original.
 * @param base Fecha base.
 * @param minutes Minutos a sumar.
 * @returns Nueva fecha desplazada.
 */
const addMinutes = (base: Date, minutes: number) => new Date(base.getTime() + minutes * 60000)

/**
 * Retorna una duración utilizable para reservar por slot de servicio.
 * @param rawDuration Duración cruda proveniente del catálogo de servicios.
 * @returns Duración en minutos (fallback: 120).
 */
const getReservationDurationMinutes = (rawDuration: any, rawUnit?: any) => {
  const duration = Number(rawDuration)
  const unit = String(rawUnit ?? 'minutos').toLowerCase()

  if (!Number.isFinite(duration) || duration <= 0) return 120

  if (unit.includes('hora')) return duration * 60

  if (unit.includes('dia')) return duration * 24 * 60

  if (unit.includes('semana')) return duration * 7 * 24 * 60

  if (unit.includes('mes')) return duration * 30 * 24 * 60

  if (unit.includes('año')) return duration * 365 * 24 * 60

  return duration
}

/**
 * Calcula el fin de reservación en función del inicio, duración y ventana activa.
 * @param start Hora de inicio seleccionada.
 * @param durationMinutes Duración efectiva del servicio en minutos.
 * @param window Ventana horaria permitida para el día (opcional).
 * @returns Hora fin ajustada al intervalo y a la ventana disponible.
 */
const resolveEndDateFromStart = (start: Date, durationMinutes: number, window?: { start: Date; end: Date } | null) => {
  const tentativeEnd = addMinutes(start, durationMinutes)

  if (!window) return tentativeEnd

  if (tentativeEnd > window.end) return new Date(window.end)

  return tentativeEnd
}

/**
 * Drawer usado para crear y editar reservaciones de servicios con selección de operador.
 * @param props Props del sidebar tipadas con `AddEventSidebarType`.
 */
const AddEventSidebarEmpresa = (props: AddEventSidebarType) => {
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

  const initialData = useMemo<FormDataType>(() => ({
    title: '',
    StartDate: new Date(),
    EndDate: new Date(),
    description: '',
    EventType: 0,
    Operador: 0,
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
  const [sucursales, setSucursales] = useState<any[]>([])

  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  const TipoNegocios = JSON.parse(localStorage.getItem('TipoNegocio')!)
  const isServiciosProfesionales = Number(TipoNegocios) === 2

  //const isServiciosPersonales = Number(TipoNegocios) === 1
  const isRestaurante = Number(TipoNegocios) === 0

  const [selectedSucursalId, setSelectedSucursalId] = useState<number>(() => Number(selectedSucursalIdProp ?? 0))

  const servicesRequestParams = useMemo(() => {
    if (!isServiciosProfesionales) return InfoUser.empresaId

    return {
      empresaId: InfoUser.empresaId,
      sucursalId: selectedSucursalId > 0 ? selectedSucursalId : undefined
    }
  }, [InfoUser.empresaId, isServiciosProfesionales, selectedSucursalId])

  const disponibilidadRequestParams = useMemo(() => {
    if (!isServiciosProfesionales) return InfoUser.empresaId

    const servicioId = Number(formData.EventType)
    const operarioId = Number(formData.articulo)

    if (!Number.isFinite(servicioId) || servicioId <= 0 || !Number.isFinite(operarioId) || operarioId <= 0) {
      return null
    }

    return {
      EmpresaId: InfoUser.empresaId,
      SucursalId: selectedSucursalId > 0 ? selectedSucursalId : undefined,
      ServicioId: servicioId,
      OperarioId: operarioId,
      Fecha: formatBackendDateTime(new Date(formData.StartDate))
    }
  }, [InfoUser.empresaId, isServiciosProfesionales, selectedSucursalId, formData.EventType, formData.articulo, formData.StartDate])

  const operatorsRequestParams = useMemo(() => {
    if (!isServiciosProfesionales) return InfoUser.empresaId

    return {
      empresaId: InfoUser.empresaId,
      sucursalId: selectedSucursalId > 0 ? selectedSucursalId : undefined,
      serviceId: Number(formData.EventType) > 0 ? Number(formData.EventType) : undefined
    }
  }, [InfoUser.empresaId, isServiciosProfesionales, selectedSucursalId, formData.EventType])

  /**
   * Hook de consulta para catálogo de servicios.
   */
  const DataRequest: any = UseFidelizacionHook(GetService, servicesRequestParams)

  /**
   * Hook de consulta para ventana horaria de disponibilidad por día.
   */
  const DisponibilidadRequest: any = UseFidelizacionHook(
    isServiciosProfesionales ? GetDisponibilidadServicioProfesional : GetDisponibilidad,
    disponibilidadRequestParams
  )

  /**
   * Hook de consulta para operadores vinculados a servicios.
   */
  const OperadoresData: any = UseFidelizacionHook(GetOperadoresFiltro, operatorsRequestParams)

  const [Servicio, SetServicio] = useState(...[DataRequest.data as Servicios])
  const [Operador, SetOperador] = useState(...[OperadoresData.data as Operadores])
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [ValidationErrorMessage, setValidationErrorMessage] = useState('')
  const [AvailableTime, setAvailableTime] = useState<TimeAvailable>(TimeAvalableInitialData)

  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones

  useEffect(() => {
    SetServicio(DataRequest.data as Servicios)
    SetOperador(OperadoresData.data as Operadores)
  }, [DataRequest.data, OperadoresData.data])

  const availableOperators = useMemo<OperadorOption[]>(() => {
    const source = (() => {
      const operadoresData = (OperadoresData.data as Operadores) ?? {}

      if (Array.isArray((operadoresData as any).operadoresFiltro) && (operadoresData as any).operadoresFiltro.length > 0) {
        return (operadoresData as any).operadoresFiltro
      }

      if (Array.isArray((operadoresData as any).operadores)) {
        return (operadoresData as any).operadores
      }

      if (Array.isArray(operadoresData)) {
        return operadoresData
      }

      return []
    })()

    return source.filter((operator: OperadorOption) => {
      const operatorServiceId = Number(operator?.ServicioId ?? operator?.servicioId ?? 0)
      const operatorSucursalId = Number(operator?.SucursalId ?? operator?.sucursalId ?? 0)

      if (Number(formData.EventType) > 0 && operatorServiceId !== Number(formData.EventType)) return false
      if (selectedSucursalId > 0 && operatorSucursalId > 0 && operatorSucursalId !== Number(selectedSucursalId)) return false

      return true
    })
  }, [OperadoresData.data, formData.EventType, selectedSucursalId])

  // Load sucursales
  useEffect(() => {
    let mounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: InfoUser.empresaId })

        if (!mounted) return

        setSucursales(
          normalizeReservacionesSucursalOptions(response, {
            empresaId: Number(InfoUser.empresaId),
            rnc: InfoUser.rnc,
            nombre: InfoUser.empresaName ?? InfoUser.empresa ?? InfoUser.nombreEmpresa ?? 'Sucursal principal'
          })
        )
      } catch {
        if (!mounted) return
        setSucursales([])
      }
    }

    void loadSucursales()

    return () => {
      mounted = false
    }
  }, [InfoUser.empresaId, InfoUser.rnc, InfoUser.empresaName, InfoUser.empresa, InfoUser.nombreEmpresa])

  /**
   * Hook derivado con la ventana horaria permitida para el día seleccionado.
   */
  const selectedWindow = useMemo(() => {
    if (isServiciosProfesionales) {
      return getProfessionalServiceWindow(DisponibilidadRequest.data ?? null, new Date(formData.StartDate))
    }

    return getServiceWindow((DisponibilidadRequest.data as DisponibilidadConfig) ?? null, new Date(formData.StartDate))
  }, [DisponibilidadRequest.data, formData.StartDate, isServiciosProfesionales])

  /**
   * Hook derivado que resuelve la duración efectiva de la reservación según el servicio seleccionado.
   */
  const reservationDurationMinutes = useMemo(() => {
    const selectedService = Servicio.servicios?.find(x => Number(x.Id) === Number(formData.EventType))

    return getReservationDurationMinutes(selectedService?.Duracion, selectedService?.Unidad)
  }, [Servicio.servicios, formData.EventType])

  /**
   * Construye el rango completo del día según configuración de disponibilidad.
   * @returns Rango horario inicial/final para el día seleccionado.
   */
  const getAllDayRangeForService = () => {
    if (selectedWindow) {
      // Cuando el backend ya define la ventana del servicio, se usa tal cual.
      return {
        startDate: new Date(selectedWindow.start),
        endDate: new Date(selectedWindow.end)
      }
    }

    // Fallback al día completo si la ventana aún no está disponible.
    const baseDate = new Date(formData.StartDate)
    const startDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 0, 0, 0, 0)
    const endDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 23, 59, 0, 0)

    return { startDate, endDate }
  }

  /**
   * Reubica la selección de fecha cuando cae fuera de la ventana activa del servicio.
   */
  useEffect(() => {
    if (!selectedWindow) return

    const selected = new Date(formData.StartDate)

    if (selected < selectedWindow.start || selected > selectedWindow.end) {
      const nextStart = new Date(selectedWindow.start)
      const nextEnd = resolveEndDateFromStart(nextStart, reservationDurationMinutes, selectedWindow)

      setFormData(prev => ({ ...prev, StartDate: nextStart, EndDate: nextEnd }))
    }
  }, [selectedWindow, formData.StartDate, reservationDurationMinutes])

  /**
   * Mantiene el fin alineado con la duración del servicio cuando cambia inicio/servicio.
   */
  useEffect(() => {
    if (formData.allDay) return

    const start = new Date(formData.StartDate)
    const expectedEnd = resolveEndDateFromStart(start, reservationDurationMinutes, selectedWindow)
    const currentEnd = new Date(formData.EndDate)

    if (Number.isNaN(start.getTime()) || Number.isNaN(expectedEnd.getTime()) || Number.isNaN(currentEnd.getTime())) return

    if (expectedEnd.getTime() !== currentEnd.getTime()) {
      setFormData(prev => ({ ...prev, EndDate: expectedEnd }))
    }
  }, [formData.StartDate, formData.EndDate, formData.allDay, reservationDurationMinutes, selectedWindow])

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
   * Carga el drawer con la reservación seleccionada cuando se edita.
    * @returns `void`.
   */
  const resetToStoredValues = useCallback(() => {
    if (calendars.selectedEvent !== null) {
      const event = calendars.selectedEvent

      setValue('title', event?.title || '')

      const startDate = event?.start ? new Date(event.start) : new Date()
      const endDate = event?.end ? new Date(event.end) : new Date()

      /**
       * Para tipoNegocio=2 (Servicios Profesionales) seleccionamos el servicio
       * buscando entre múltiples claves que el backend puede usar. Se escoge
       * el primer id numérico positivo encontrado porque el API puede exponer
       * el id en distintas propiedades (`servicioId`, `eventId`, `Articulo`,
       * `articulo`, `eventType`, etc.). Esto garantiza que el dropdown de
       * servicio muestre el valor correcto independientemente de la forma del
       * payload.
       */
      const selectedServiceId = (() => {
        const candidates = [
          event?.servicioId,
          event?.ServicioId,
          event?.serviceId,
          event?.extendedProps?.servicioId,
          event?.extendedProps?.ServicioId,
          event?.extendedProps?.serviceId,
          event?.eventId,
          event?.extendedProps?.eventId,
          event?.eventType,
          event?.EventType,
          isServiciosProfesionales ? event?.articulo : undefined,
          event?.extendedProps?.articulo
        ]

        const found = candidates.find(value => Number(value) > 0)

        return Number(found ?? 0)
      })()

      const selectedOperatorId = Number(
        isServiciosProfesionales
          ? (event?.operarioId ?? event?.extendedProps?.operarioId ?? 0)
          : (event?.articulo ?? event?.extendedProps?.articulo ?? 0)
      )

      const selectedService = (Servicio.servicios ?? []).find(x => Number(x.Id) === selectedServiceId)

      const resolvedPrice = Number(
        event?.servicioPrecio ??
          event?.extendedProps?.servicioPrecio ??
          event?.precio ??
          event?.price ??
          event?.extendedProps?.precio ??
          event?.extendedProps?.price ??
          selectedService?.Precio ??
          0
      )

      const resolvedSucursalId = Number(Number(selectedSucursalIdProp) > 0 ? Number(selectedSucursalIdProp) : (event?.sucursalId ?? event?.extendedProps?.sucursalId ?? event?.empresaid ?? event?.empresaId ?? InfoUser?.sucursalid ?? InfoUser?.SucursalId ?? InfoUser?.empresaId ?? 0))

      // Carga los datos del evento y su operador asociado para editar sin perder contexto.
      setFormData({
        title: event?.title || '',
        StartDate: startDate,
        EndDate: endDate,
        description: event?.description ?? event?.extendedProps?.description ?? '',
        articulo: selectedOperatorId,
        EventType: selectedServiceId,
        EventTypes: [{ id: 1, nombre: 'Terraza' }],
        Operador: selectedOperatorId,
        allDay: Boolean(event?.allDay),
        QTY: 1,
        price: resolvedPrice,
        Total: 0
      })

      setSelectedSucursalId(resolvedSucursalId)
    }
  }, [calendars.selectedEvent, setValue, Servicio.servicios, InfoUser?.sucursalid, InfoUser?.SucursalId, InfoUser?.empresaId, selectedSucursalIdProp, isServiciosProfesionales])

  /**
   * Limpia el estado del drawer para una nueva reservación de servicio.
    * @returns `void`.
   */
  const resetToEmptyValues = useCallback(() => {
    setFormData(initialData)
    setSelectedSucursalId(0)
  }, [initialData])

  /**
   * Cierra el drawer y reinicia los mensajes de validación.
    * @returns `Promise<void>`.
   */
  const handleSidebarClose = async () => {
    setFormData(initialData)
    setSelectedSucursalId(0)
    clearErrors()
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
    SetVisibleFalseAlert(false)
    SetVisibleTrueAlert(false)
    setValidationErrorMessage('')
    setCurrentStep(5)
  }

  /**
   * Elimina una reservación de servicios con operador usando DeleteReservas.
   *
    * Flujo UX de popouts:
    * 1) Muestra confirmación "¿Estas seguro?" dentro del drawer.
    * 2) Si confirma, elimina por id de reservación (no por id de servicio) y refresca.
    * 3) Muestra popout de éxito y luego cierra el drawer.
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
          principal?.Nombre ??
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
   * Mantiene coherente el rango de fechas cuando se mueve la fecha inicial.
    * @param date Fecha seleccionada como inicio.
    * @returns `void`.
   */
  const handleStartDate = (date: Date) => {
    if (formData.allDay) return

    const nextStart = new Date(date)
    const nextEnd = resolveEndDateFromStart(nextStart, reservationDurationMinutes, selectedWindow)

    setFormData(prev => ({ ...prev, StartDate: nextStart, EndDate: nextEnd }))
  }

  /**
   * Envía una nueva reservación de servicio después de validar correctamente.
    *
    * Flujo UX de popout:
    * muestra éxito dentro del drawer antes de cerrarlo para que el feedback sea visible.
   */
  const handleCreate = async () => {

    // Nota: no bloquear la creación si `selectedWindow` todavía no está cargada.
    // La validación final se realizará mediante `performValidation()` que llama al endpoint `ValidReservacion`.

    /**
     * Resuelve la sucursal activa para validar y persistir la reservación.
     */
    const sucursalId = Number(
      selectedSucursalId > 0 ? selectedSucursalId :
      calendars.selectedEvent?.sucursalId ??
      calendars.selectedEvent?.extendedProps?.sucursalId ??
      InfoUser?.sucursalid ??
      InfoUser?.SucursalId ??
      InfoUser?.empresaId
    )

    if (!Number.isFinite(sucursalId) || sucursalId <= 0) {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarSucursalValida ?? 'Debe seleccionar una sucursal valida antes de guardar.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    // Calcula la duración del servicio para validación backend
    const selectedService = Servicio.servicios?.find(x => Number(x.Id) === Number(formData.EventType))
    const serviceDurationMinutes = getReservationDurationMinutes(selectedService?.Duracion)

    const params: any = {
      empresaid: InfoUser.empresaId,
      SucursalId: sucursalId,
      ZonaId: isRestaurante ? Number(formData.EventType) : 0,
      tipoNegocio: TipoNegocios,
      TipoNegocio: TipoNegocios,
      title: formData.title,

      // Para servicios (personales/profesionales) Articulo debe ser el ID del servicio
      Articulo: isRestaurante ? formData.articulo : Number(formData.EventType),
      startDate: FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      description: formData.description,
      EventType: formData.EventType,
      allDay: formData.allDay,
      QTY: formData.QTY,
      price: parseFloat(formData.price.toString() + '.00'),
      executed: false,
      isEnable: true,
      total: parseFloat(formData.price.toString() + '.00'),
      usuarioId: InfoUser.usuarioid,
      usuarioid: InfoUser.usuarioid,
      OperarioId: isServiciosProfesionales ? Number(formData.articulo) : null,

      // Backend valida que (EndDate - StartDate) == ServicioDuracion
      ServicioDuracion: serviceDurationMinutes,
      ServicioDuracionUnidad: 'minutes'
    }

    await CreateReservacion_Personal(params)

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
   * Actualiza la reservación seleccionada y conserva el estado refrescado del calendario.
    *
    * Flujo UX de popout:
    * muestra éxito dentro del drawer antes de cerrarlo para mantener consistencia con crear/eliminar.
   */
  const handleUpdate = async () => {
    if (!calendars.selectedEvent) return

    // Nota: no bloquear la actualización si `selectedWindow` todavía no está cargada.
    // La validación final se realizará mediante `performValidation()` que llama al endpoint `ValidReservacion`.

    /**
     * Obtiene la sucursal desde el evento actual o el contexto del usuario.
     */
    const sucursalId = Number(
      selectedSucursalId > 0 ? selectedSucursalId :
      calendars.selectedEvent?.sucursalId ??
      calendars.selectedEvent?.extendedProps?.sucursalId ??
      InfoUser?.sucursalid ??
      InfoUser?.SucursalId ??
      InfoUser?.empresaId
    )

    if (!Number.isFinite(sucursalId) || sucursalId <= 0) {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarSucursalValida ?? 'Debe seleccionar una sucursal valida antes de guardar.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    // Calcula la duración del servicio para validación backend
    const selectedService = Servicio.servicios?.find(x => Number(x.Id) === Number(formData.EventType))
    const serviceDurationMinutes = getReservationDurationMinutes(selectedService?.Duracion)

    const params: any = {
      reservacionId: parseInt(calendars.selectedEvent.id),
      empresaId: InfoUser.empresaId,
      SucursalId: sucursalId,
      ZonaId: isRestaurante ? Number(formData.EventType) : 0,
      tipoNegocio: TipoNegocios,
      TipoNegocio: TipoNegocios,
      title: formData.title,
      Articulo: isRestaurante ? formData.articulo : Number(formData.EventType),
      startDate: FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      description: formData.description,
      EventType: formData.EventType.toString(),
      allDay: formData.allDay,
      QTY: formData.QTY,
      price: parseFloat(formData.price.toString() + '.00'),
      executed: false,
      isEnable: true,
      total: parseFloat(formData.price.toString() + '.00'),
      usuarioId: InfoUser.usuarioid,
      usuarioid: InfoUser.usuarioid,
      OperarioId: isServiciosProfesionales ? Number(formData.articulo) : null,

      // Backend valida que (EndDate - StartDate) == ServicioDuracion
      ServicioDuracion: serviceDurationMinutes,
      ServicioDuracionUnidad: 'minutes'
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

  const canSelectService = Number(selectedSucursalId) > 0
  const canSelectOperator = canSelectService && Number(formData.EventType) > 0

  const requiresArticulo = isRestaurante || isServiciosProfesionales

  const canSubmitReservation =
    Number(selectedSucursalId) > 0 &&
    Number(formData.EventType) > 0 &&
    (requiresArticulo ? Number(formData.articulo) > 0 : true) &&
    formData.title.trim().length > 0


  /**
   * Renderiza el pie de acciones usado por el formulario de reservación empresarial.
   */
  const RenderSidebarFooter = () => {

    return (
      <div className='flex gap-4'>
        <Button variant='outlined' color='secondary' onClick={resetToEmptyValues}>
          {t?.DrawerAddReservaciones?.limpiar ?? 'Limpiar'}
        </Button>

        <Button
          type='submit'
          variant='contained'
          disabled={!canSubmitReservation}
        >
          {t?.DrawerAddReservaciones?.guardar ?? 'Guardar'}
        </Button>
      </div>
    )
  }

  const ScrollWrapper = isBelowSmScreen ? 'div' : PerfectScrollbar

  const hydrationKeyRef = useRef<string | null>(null)

  const selectedEventId = useMemo(() => {
    const parsed = Number(calendars.selectedEvent?.id)

    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  }, [calendars.selectedEvent?.id])

  /**
   * Hidrata el formulario al abrir el drawer según modo creación/edición.
   */
  useEffect(() => {
    if (!addEventSidebarOpen) {
      hydrationKeyRef.current = null

      return
    }

    const hydrationKey = selectedEventId !== null ? `edit-${selectedEventId}` : 'create'

    if (hydrationKeyRef.current === hydrationKey) return

    if (selectedEventId !== null) {
      resetToStoredValues()
    } else {
      resetToEmptyValues()
    }

    hydrationKeyRef.current = hydrationKey
  }, [addEventSidebarOpen, selectedEventId, resetToStoredValues, resetToEmptyValues])

  /**
   * Actualiza el servicio seleccionado, la lista de operadores y el precio de la reservación.
   */
  const handlerChangeServicio = (event: number) => {
    const Articulovalues = Servicio.servicios?.find(x => x.Id == event)

    setFormData({
      ...formData,
      EventType: event,
      articulo: 0,
      Operador: 0,
      QTY: 0,
      price: Number(Articulovalues?.Precio ?? 0),
      Total: Number(Articulovalues?.Precio ?? 0)
    })
    SetVisibleTrueAlert(false)
    SetVisibleFalseAlert(false)
    setValidationErrorMessage('')
  }

  const handlerChangeSucursal = (event: number) => {
    setSelectedSucursalId(event)

    setFormData({
      ...formData,
      EventType: 0,
      articulo: 0,
      Operador: 0,
      price: 0,
      Total: 0
    })

    SetOperador({ ...Operador, operadoresFiltro: [] })
    SetVisibleTrueAlert(false)
    SetVisibleFalseAlert(false)
    setValidationErrorMessage('')
  }

  /**
   * Renderiza el mensaje de validación de disponibilidad.
    * @returns Alerta de éxito/error o `undefined`.
   */
  const alert = () => {
    if (VisibleFalseAlert) {
      return (
        <Alert severity='error'>
          {ValidationErrorMessage}
        </Alert>
      )
    }

    if (VisibleTrueAlert) {
      return (
        <Alert severity='success'>
          {t?.Mensajes?.reservacionDisponible ?? 'Reservacion Disponible'}
        </Alert>
      )
    }
  }

  /**
   * Muestra la ventana horaria disponible cuando el horario seleccionado no es válido.
    * @returns Bloque de ayuda de horario disponible o `undefined`.
   */
  const availability = () => {

    const hasValidAvailabilityWindow =
      AvailableTime.TimeStart instanceof Date &&
      AvailableTime.TimeEnd instanceof Date &&
      !Number.isNaN(AvailableTime.TimeStart.getTime()) &&
      !Number.isNaN(AvailableTime.TimeEnd.getTime()) &&
      AvailableTime.TimeStart.getTime() !== AvailableTime.TimeEnd.getTime()

    if (VisibleFalseAlert && hasValidAvailabilityWindow) {
      return (
        <Typography>
          <p style={{ color: 'red' }}>
            {(t?.Mensajes?.horarioDisponibleDe || 'Horario Disponible de:')} {formatHourAmPm(AvailableTime.TimeStart)} {(t?.Mensajes?.hasta || 'a')} {formatHourAmPm(AvailableTime.TimeEnd)}
          </p>
        </Typography>
      )
    }

    if (VisibleFalseAlert) {
      return (
        <Typography>
          <p style={{ color: 'red' }}>
            {t?.Mensajes?.reservacionNoDisponible || 'No hay un horario disponible para la combinación seleccionada.'}
          </p>
        </Typography>
      )
    }
  }

  /**
   * Normaliza una fecha al formato que esperan los endpoints de reservación.
    * @param fecha Fecha a formatear.
    * @returns Fecha en formato `yyyy-MM-dd HH:mm`.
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
    * @param date Fecha/hora a formatear.
    * @returns Hora en formato `h:mm am|pm`.
   */
  const formatHourAmPm = (date: Date) => {
    const hours = date.getHours()
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const suffix = hours >= 12 ? 'pm' : 'am'
    const normalizedHour = hours % 12 || 12

    return `${normalizedHour}:${minutes} ${suffix}`
  }

  const getSucursalLabel = () => {
    const selectedSucursal = sucursales.find((sucursal: any) => Number(sucursal.empresaId) === Number(selectedSucursalId))

    return selectedSucursal?.nombre || InfoUser?.empresaName || InfoUser?.empresa || InfoUser?.nombreEmpresa || `Sucursal ${selectedSucursalId}`
  }

  const getServicioLabel = () => {
    const selectedService = Servicio.servicios?.find(x => Number(x.Id) === Number(formData.EventType))

    return selectedService?.Nombre || `Servicio ${formData.EventType}`
  }

  const getOperadorLabel = () => {
    const selectedOperator = availableOperators.find(x => Number(x.OperadorId ?? x.operadorId ?? x.id) === Number(formData.articulo))

    return (selectedOperator?.Operador ?? selectedOperator?.operador ?? selectedOperator?.Nombre) || `Operador ${formData.articulo}`
  }

  const buildValidationMessage = (reason: 'sucursal' | 'servicio' | 'operador' | 'horario' | 'no-disponible', backendMessage?: string) => {
    const mensajes: any = t?.Mensajes

    if (reason === 'sucursal') {
      return mensajes?.debeSeleccionarSucursalValida ?? 'Debes seleccionar una sucursal válida antes de continuar.'
    }

    if (reason === 'servicio') {
      return mensajes?.debeSeleccionarServicioValidoAntesValidar ?? 'Debes seleccionar un servicio válido antes de continuar.'
    }

    if (reason === 'operador') {
      return 'Debes seleccionar un operador válido antes de continuar.'
    }

    if (reason === 'horario') {
      return backendMessage || `El horario ${formatHourAmPm(formData.StartDate)} - ${formatHourAmPm(formData.EndDate)} no está disponible para ${getSucursalLabel()}, ${getServicioLabel()} y ${getOperadorLabel()}.`
    }

    return backendMessage || `No hay disponibilidad para ${getSucursalLabel()}, ${getServicioLabel()} y ${getOperadorLabel()} en la fecha seleccionada.`
  }

  /**
   * Valida si la empresa y el rango horario seleccionados están disponibles.
   *
   * Retorna true si la validación fue exitosa, false si hay conflicto.
   */
  const performValidation = async (): Promise<boolean> => {
    // En edición conserva el Id real; en creación envía 0 para el contrato del backend.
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

    /**
     * Obtiene la sucursal desde el evento actual o el contexto del usuario.
     */
    const sucursalId = Number(
      selectedSucursalId > 0 ? selectedSucursalId :
      calendars.selectedEvent?.sucursalId ??
      calendars.selectedEvent?.extendedProps?.sucursalId ??
      InfoUser?.sucursalid ??
      InfoUser?.SucursalId ??
      InfoUser?.empresaId
    )

    if (!Number.isFinite(sucursalId) || sucursalId <= 0) {
      setValidationErrorMessage(buildValidationMessage('sucursal'))
      SetVisibleTrueAlert(false)
      SetVisibleFalseAlert(true)

      return false
    }

    if (!Number.isFinite(Number(formData.EventType)) || Number(formData.EventType) <= 0) {
      setValidationErrorMessage(buildValidationMessage('servicio'))
      SetVisibleTrueAlert(false)
      SetVisibleFalseAlert(true)

      return false
    }

    // Para restaurante y servicios profesionales se requiere un articulo (mesa u operario).
    if (isRestaurante || isServiciosProfesionales) {
      if (!Number.isFinite(Number(formData.articulo)) || Number(formData.articulo) <= 0) {
        setValidationErrorMessage(buildValidationMessage('operador'))
        SetVisibleTrueAlert(false)
        SetVisibleFalseAlert(true)

        return false
      }
    }

    const params: any = {
      Id: reservationId,
      Empresaid: InfoUser.empresaId,
      SucursalId: sucursalId,

      // ZonaId y Articulo se mapean según tipo de negocio
      ZonaId: isRestaurante ? Number(formData.EventType) : 0,
      Articulo: isRestaurante ? formData.articulo : Number(formData.EventType),
      StartDate: FormateDate(formData.StartDate),
      EndDate: FormateDate(formData.EndDate),
      usuarioid: InfoUser.usuarioid,
      tipoNegocio: TipoNegocios,
      TipoNegocio: TipoNegocios,
      OperarioId: isServiciosProfesionales ? Number(formData.articulo) : null,

      // Backend valida que (EndDate - StartDate) == ServicioDuracion
      ServicioDuracion: reservationDurationMinutes,
      ServicioDuracionUnidad: 'minutes'
    }

    const resp: any = await ValidReservacion(params)

    const isDisponible =
      resp?.disponible === true ||
      resp?.disponible === 1 ||
      resp?.disponible === '1' ||
      String(resp?.disponible).toLowerCase() === 'true'

    const selectedEventStart = calendars.selectedEvent?.start ? new Date(calendars.selectedEvent.start) : null
    const selectedEventEnd = calendars.selectedEvent?.end ? new Date(calendars.selectedEvent.end) : selectedEventStart

    // Si el slot no cambió respecto a la edición original, no se bloquea por autocolisión.
    const matchesOriginalEditSlot =
      Boolean(calendars.selectedEvent && calendars.selectedEvent.title?.length) &&
      selectedEventStart !== null &&
      selectedEventEnd !== null &&
      selectedEventStart.getTime() === new Date(formData.StartDate).getTime() &&
      selectedEventEnd.getTime() === new Date(formData.EndDate).getTime() &&
      Number(calendars.selectedEvent?.articulo ?? 0) === Number(formData.articulo)

    if (isDisponible || matchesOriginalEditSlot) {
      setValidationErrorMessage('')
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)

      return true
    } else {
      const backendMessage = resp?.message || t?.Mensajes?.reservacionNoDisponible

      setValidationErrorMessage(
        resp?.timeAvailable?.timeStart && resp?.timeAvailable?.timeEnd
          ? buildValidationMessage('horario', backendMessage)
          : buildValidationMessage('no-disponible', backendMessage)
      )

      if (resp?.timeAvailable?.timeStart && resp?.timeAvailable?.timeEnd) {
        setAvailableTime({
          ...AvailableTime,
          TimeStart: new Date(resp.timeAvailable.timeStart),
          TimeEnd: new Date(resp.timeAvailable.timeEnd),
          IsDayAvaileable: resp.timeAvailable.isDayAvaileable
        })
      } else {
        setAvailableTime({
          IsDayAvaileable: false,
          TimeStart: new Date(),
          TimeEnd: new Date()
        })
      }

      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return false
    }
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
              label={t?.DrawerAddReservaciones?.titulo ?? 'Titulo'}
              fullWidth
              required={true}
              placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            ></CustomTextField>
            <CustomTextField
              select
              fullWidth
              id='sucursal-select'
              value={selectedSucursalId}
              onChange={e => handlerChangeSucursal(Number(e.target.value))}
              label={t?.DrawerAddReservaciones?.sucursal ?? 'Sucursal'}
            >
              {sucursales.length === 0 ? (
                <MenuItem value={Number(InfoUser.empresaId)}>
                  {InfoUser.empresaName ?? InfoUser.empresa ?? InfoUser.nombreEmpresa ?? 'Sucursal principal'}
                </MenuItem>
              ) : (
                sucursales.map((sucursal: any) => (
                  <MenuItem key={sucursal.empresaId} value={Number(sucursal.empresaId)}>
                    {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
                  </MenuItem>
                ))
              )}
            </CustomTextField>
            <CustomTextField
              select
              fullWidth
              id='country'
              value={formData.EventType}
              disabled={!canSelectService}
              onChange={e => {
                handlerChangeServicio(Number(e.target.value))
              }}
              label={t?.DrawerAddReservaciones?.servicio ?? 'Servicio'}
              inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              <MenuItem value={0}>
                {t?.DrawerAddReservaciones?.seleccionaServicio ?? 'Selecciona un servicio'}
              </MenuItem>
              {Servicio.servicios?.map(x => (
                <MenuItem key={x.Id} value={x.Id}>
                  {x.Nombre}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              select
              fullWidth
              id='country'
              disabled={!canSelectOperator}
              value={formData.articulo}
              onChange={e => {
                const operatorId = Number(e.target.value)

                setFormData({
                  ...formData,
                  articulo: operatorId,
                  Operador: operatorId
                })
              }}
              label={t?.DrawerAddReservaciones?.operador ?? 'Operador'}
              inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              <MenuItem value={0}>
                {t?.DrawerAddReservaciones?.seleccionaOperador ?? 'Selecciona un operador'}
              </MenuItem>
              {availableOperators.map(x => (
                <MenuItem key={Number(x.OperadorId ?? x.operadorId ?? x.id)} value={Number(x.OperadorId ?? x.operadorId ?? x.id)}>
                  {x.Operador ?? x.operador ?? x.Nombre ?? `Operador ${x.OperadorId ?? x.operadorId ?? x.id}`}
                </MenuItem>
              ))}
            </CustomTextField>
            <AppReactDatepicker
              selectsStart
              id='event-start-date'
              endDate={formData.EndDate as EventDateType}
              selected={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              filterDate={(date: Date) => {
                if (isServiciosProfesionales) return true

                return Boolean(getServiceWindow((DisponibilidadRequest.data as DisponibilidadConfig) ?? null, date))
              }}
              filterTime={(time: Date) => {
                if (isServiciosProfesionales) {
                  const hasServiceAndOperator = Number(formData.EventType) > 0 && Number(formData.articulo) > 0

                  // Si aún no se seleccionó servicio u operador, no permitir selección de hora
                  if (!hasServiceAndOperator) return false

                  // Si ya se eligió servicio+operador pero la respuesta de disponibilidad
                  // aún no llegó, permitir provisionalmente seleccionar hora para editar.
                  if (!selectedWindow) return true

                  const selectedTime = new Date(time)

                  return isTimeWithinAvailability(selectedTime, selectedWindow)
                }

                if (!selectedWindow) return false

                const selectedTime = new Date(time)

                return isTimeWithinAvailability(selectedTime, selectedWindow)
              }}
              minTime={selectedWindow?.start}
              maxTime={selectedWindow?.end}
              showTimeSelect={!formData.allDay || Boolean(calendars.selectedEvent && calendars.selectedEvent.title?.length)}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd HH:mm'}
              customInput={<PickersComponent label={t?.DrawerAddReservaciones?.seleccionarFecha ?? 'Seleccionar Fecha'} registername='startDate' />}
              onChange={(date: Date) => {
                const nextStart = new Date(date)

                const nextEnd = formData.allDay
                  ? new Date(nextStart)
                  : resolveEndDateFromStart(nextStart, reservationDurationMinutes, selectedWindow)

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
                        // El switch de día completo expande la reserva a la ventana completa del servicio.
                        const range = getAllDayRangeForService()

                        setFormData({
                          ...formData,
                          allDay,
                          StartDate: range.startDate,
                          EndDate: range.endDate
                        })
                      } else {
                        const nextStart = new Date(formData.StartDate)
                        const nextEnd = resolveEndDateFromStart(nextStart, reservationDurationMinutes, selectedWindow)

                        setFormData({ ...formData, allDay, EndDate: nextEnd })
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
              <Typography>{t?.DrawerAddReservaciones?.cantidadArticulosDisponibles ?? 'Cantidad de Articulos Disponibles:'} {MaxValue}</Typography>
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
                  <Typography>{t?.DrawerAddReservaciones?.Total ?? 'TOTAL'}</Typography>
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

export default AddEventSidebarEmpresa
