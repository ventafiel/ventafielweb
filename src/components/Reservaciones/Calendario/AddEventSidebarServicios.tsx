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
import { GetDisponibilidad, GetService, GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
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
 * Estado local del formulario usado por el drawer de reservaciones de servicios.
 */
type TimeAvailable = {
  IsDayAvaileable: boolean
  TimeStart: Date
  TimeEnd: Date

}

type Servicios = {
  servicios?: { Id: number; Nombre: string; Duracion: number; Unidad?: string; Precio?: number; precio?: number }[]
}

/**
 * Valores del formulario para reservaciones de servicios sin operadores.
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
  sucursalId: number
}

const createEmptyFormData = (sucursalId = 0): FormDataType => ({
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
  articulo: 0,
  sucursalId
})

type DisponibilidadConfig = {
  horario?: any[]
  disponibilidad?: any[]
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

/**
 * Resuelve un id de servicio utilizable para validar/guardar.
 * @param formData Estado actual del formulario.
 * @returns Id de servicio válido o 0 cuando no hay selección.
 */
const getEffectiveServiceId = (formData: FormDataType) => {
  const fromArticulo = Number(formData.articulo)

  if (Number.isFinite(fromArticulo) && fromArticulo > 0) return fromArticulo

  const fromEventType = Number(formData.EventType)

  if (Number.isFinite(fromEventType) && fromEventType > 0) return fromEventType

  return 0
}

/**
 * Resuelve el precio del servicio aceptando variantes de casing del backend.
 * @param service Servicio seleccionado.
 * @returns Precio numérico o 0.
 */
const getServicePrice = (service: any) => {
  if (!service) return 0

  return Number(service.Precio ?? service.precio ?? 0)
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

  if (!Number.isFinite(duration) || duration <= 0) return 120

  const normalizedUnit = String(rawUnit ?? '').trim().toLowerCase()

  if (normalizedUnit === 'hour' || normalizedUnit === 'hours' || normalizedUnit === 'hora' || normalizedUnit === 'horas') {
    return duration * 60
  }

  if (normalizedUnit === 'day' || normalizedUnit === 'days' || normalizedUnit === 'dia' || normalizedUnit === 'dias') {
    return duration * 24 * 60
  }

  if (normalizedUnit === 'week' || normalizedUnit === 'weeks' || normalizedUnit === 'semana' || normalizedUnit === 'semanas') {
    return duration * 7 * 24 * 60
  }

  if (normalizedUnit === 'month' || normalizedUnit === 'months' || normalizedUnit === 'mes' || normalizedUnit === 'meses') {
    return duration * 30 * 24 * 60
  }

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
 * Drawer usado para crear y editar reservaciones de servicios.
 * @param props Props del sidebar tipadas con `AddEventSidebarType`.
 */
const AddEventSidebarServicios = (props: AddEventSidebarType) => {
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

  const TimeAvalableInitialData: TimeAvailable = {
    IsDayAvaileable: false,
    TimeStart: new Date(),
    TimeEnd: new Date()
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(createEmptyFormData(Number(selectedSucursalIdProp ?? 0)))
  const [sucursales, setSucursales] = useState<any[]>([])
  const [selectedSucursalId, setSelectedSucursalId] = useState<number>(() => Number(selectedSucursalIdProp ?? 0))
  const userChangedSucursalRef = useRef(false)

  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  const servicesRequestParams = useMemo(() => {
    const sucursalId = Number(selectedSucursalId ?? formData.sucursalId ?? 0)

    return {
      empresaId: InfoUser.empresaId,
      sucursalId: Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined
    }
  }, [InfoUser.empresaId, formData.sucursalId, selectedSucursalId])

  /**
   * Hook de consulta para catálogo de servicios.
   */
  const DataRequest: any = UseFidelizacionHook(GetService, servicesRequestParams)

  /**
   * Hook de consulta para ventana horaria de disponibilidad por día.
   */
  const DisponibilidadRequest: any = UseFidelizacionHook(GetDisponibilidad, InfoUser.empresaId)
  const rawTipoNegocio = JSON.parse(localStorage.getItem('TipoNegocio') ?? '0')
  const TipoNegocios = Number.isFinite(Number(rawTipoNegocio)) ? Number(rawTipoNegocio) : 1

  const [Servicio, SetServicio] = useState(...[DataRequest.data as Servicios])
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [ValidationErrorMessage, setValidationErrorMessage] = useState('')
  const [AvailableTime, setAvailableTime] = useState<TimeAvailable>(TimeAvalableInitialData)

  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones

  useEffect(() => {
    if (!addEventSidebarOpen) return

    if (!userChangedSucursalRef.current) {
      setSelectedSucursalId(Number(selectedSucursalIdProp ?? 0))
    }
  }, [addEventSidebarOpen, selectedSucursalIdProp])

  useEffect(() => {
    SetServicio(DataRequest.data as Servicios)
  }, [DataRequest.data])

  useEffect(() => {
    if (DataRequest.loading) return
    if (Number(formData.EventType) <= 0) return

    const hasSelectedService = Boolean(Servicio.servicios?.some(x => Number(x.Id) === Number(formData.EventType)))

    if (!hasSelectedService) {
      setFormData(prev => ({ ...prev, EventType: 0, articulo: 0, price: 0, Total: 0 }))
    }
  }, [DataRequest.loading, Servicio.servicios, formData.EventType])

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

  const selectedWindow = useMemo(() => {
    return getServiceWindow((DisponibilidadRequest.data as DisponibilidadConfig) ?? null, new Date(formData.StartDate))
  }, [DisponibilidadRequest.data, formData.StartDate])

  /**
   * Hook derivado que resuelve la duración efectiva de la reservación según el servicio seleccionado.
   */
  const reservationDurationMinutes = useMemo(() => {
    const selectedService = Servicio.servicios?.find(x => Number(x.Id) === Number(formData.EventType))

    return getReservationDurationMinutes(selectedService?.Duracion, selectedService?.Unidad)
  }, [Servicio.servicios, formData.EventType])

  /**
   * Construye el rango completo del día a partir de la ventana del servicio.
   *
   * Si la ventana no está disponible, usa como fallback el día completo
   * para mantener el selector funcional.
   * @returns Rango horario inicial/final para el día seleccionado.
   */
  const getAllDayRangeForService = () => {
    if (selectedWindow) {
      // Usa la ventana configurada del servicio cuando el backend ya la define.
      return {
        startDate: new Date(selectedWindow.start),
        endDate: new Date(selectedWindow.end)
      }
    }

    // Fallback al día completo si todavía no existe ventana calculada.
    const baseDate = new Date(formData.StartDate)
    const startDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 0, 0, 0, 0)
    const endDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 23, 59, 0, 0)

    return { startDate, endDate }
  }

  /**
   * Ajusta la fecha seleccionada cuando queda fuera de la ventana válida del servicio.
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
      const startDate = event?.start ? new Date(event.start) : new Date()
      const endDate = event?.end ? new Date(event.end) : startDate

      /**
       * Resuelve el id del servicio probando múltiples claves del payload en orden
       * de confianza. Se usa el primer valor numérico positivo encontrado.
       * Nota: `eventId` puede llegar en 0, por eso va al final de la lista.
       */
      const selectedServiceId = (() => {
        const candidates = [
          event?.eventTypeId,                       // 209 ✓ campo más confiable
          event?.eventType,                          // "209" como string
          event?.servicioId,
          event?.extendedProps?.servicioId,
          event?.extendedProps?.eventTypeId,
          event?.extendedProps?.eventType,
          event?.articulo,                           // fallback numérico
          event?.extendedProps?.articulo,
          event?.extendedProps?.eventId,

          // eventId al final porque puede llegar en 0
          event?.eventId,
        ]

        const found = candidates.find(value => Number(value) > 0)

        return Number(found ?? 0)
      })()

      const servicioSeleccionado = Servicio.servicios?.find(x => Number(x.Id) === selectedServiceId)

      setValue('title', event?.title || '')

      /**
       * Resuelve el precio buscando el primer valor mayor que 0 entre los campos
       * del payload. Se evita usar `??` encadenado porque `precio: 0` no activa
       * el operador nullish y pisaría `servicioPrecio: 1500`.
       */
      const resolvedPrice = (() => {
        const candidates = [
          event?.servicioPrecio,
          event?.extendedProps?.servicioPrecio,
          event?.extendedProps?.precio,
          event?.extendedProps?.price,
        ]

        const fromEvent = candidates.find(v => Number(v) > 0)

        return Number(fromEvent ?? getServicePrice(servicioSeleccionado) ?? 0)
      })()

      setFormData({
        title: event?.title || '',
        StartDate: startDate,
        EndDate: endDate,
        description: event?.description ?? event?.extendedProps?.description ?? '',
        articulo: selectedServiceId,
        EventType: selectedServiceId,
        EventTypes: [{ id: 1, nombre: 'Terraza' }],
        allDay: Boolean(event?.allDay),
        QTY: 1,
        price: resolvedPrice,
        Total: 0,
        sucursalId: Number(
          event?.sucursalId ??
          event?.extendedProps?.sucursalId ??
          (Number(selectedSucursalIdProp) > 0 ? selectedSucursalIdProp : undefined) ??
          InfoUser?.empresaId ??
          0
        )
      })

      setSelectedSucursalId(Number(
        event?.sucursalId ??
        event?.extendedProps?.sucursalId ??
        (Number(selectedSucursalIdProp) > 0 ? selectedSucursalIdProp : undefined) ??
        InfoUser?.empresaId ??
        0
      ))

      userChangedSucursalRef.current = false
    }
  }, [Servicio.servicios, calendars.selectedEvent, setValue, selectedSucursalIdProp, InfoUser?.empresaId])

  /**
   * Limpia el estado del drawer para una nueva reservación de servicio.
   * @returns `void`.
   */
  const resetToEmptyValues = useCallback(() => {
    const defaultSucursalId = Number(selectedSucursalIdProp ?? 0)

    setFormData(createEmptyFormData(defaultSucursalId))
    setSelectedSucursalId(defaultSucursalId)
    userChangedSucursalRef.current = false
  }, [selectedSucursalIdProp])

  /**
   * Cierra el drawer y reinicia los mensajes de validación.
   * @returns `Promise<void>`.
   */
  const handleSidebarClose = async () => {
    resetToEmptyValues()
    clearErrors()
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
    SetVisibleFalseAlert(false)
    SetVisibleTrueAlert(false)
    setValidationErrorMessage('')
    setCurrentStep(5)
  }

  /**
   * Elimina una reservación de servicios usando DeleteReservas por id de reservación.
   *
   * Flujo UX de popouts:
   * 1) Muestra confirmación "¿Estas seguro?" dentro del drawer.
   * 2) Si confirma, elimina y refresca el calendario.
   * 3) Muestra popout de éxito y luego cierra el drawer.
   * @returns `Promise<void>`.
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
   * Envía una nueva reservación de servicio después de validar disponibilidad.
   *
   * Flujo UX de popout:
   * muestra éxito dentro del drawer antes de cerrarlo para evitar que se pierda visualmente.
   */
  const handleCreate = async () => {
    if (!selectedWindow) {
      setValidationErrorMessage(t?.Mensajes?.horarioFueraDeVentanaDisponible ?? 'Horario fuera de la ventana disponible del servicio.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const articuloId = getEffectiveServiceId(formData)

    const effectiveSucursalId = Number(formData.sucursalId ?? selectedSucursalId ?? 0)

    /**
     * Resuelve la sucursal activa para validar y persistir la reservación.
     */
    const sucursalId = Number(
      effectiveSucursalId ??
      calendars.selectedEvent?.sucursalId ??
      calendars.selectedEvent?.extendedProps?.sucursalId ??
      InfoUser?.sucursalid ??
      InfoUser?.SucursalId ??
      InfoUser?.empresaId
    )

    if (!Number.isFinite(sucursalId) || sucursalId <= 0) {
      setValidationErrorMessage('Debe seleccionar una sucursal valida antes de guardar.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    if (articuloId <= 0) {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarServicioValido ?? 'Debe seleccionar un servicio valido antes de guardar.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const params = {
      empresaid: InfoUser.empresaId,
      SucursalId: formData.sucursalId > 0 ? formData.sucursalId : sucursalId,
      ZonaId: Number(formData.EventType),
      tipoNegocio: TipoNegocios,
      title: formData.title,
      Articulo: articuloId,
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
      OperarioId: null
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
   * Actualiza una reservación de servicios sin crear una nueva entrada.
   *
   * Flujo UX de popout:
   * muestra éxito dentro del drawer antes de cerrarlo para conservar consistencia.
   */
  const handleUpdate = async () => {
    if (!calendars.selectedEvent) return

    if (!selectedWindow) {
      setValidationErrorMessage(t?.Mensajes?.horarioFueraDeVentanaDisponible ?? 'Horario fuera de la ventana disponible del servicio.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const articuloId = getEffectiveServiceId(formData)

    const effectiveSucursalId = Number(formData.sucursalId ?? selectedSucursalId ?? 0)

    /**
     * Obtiene la sucursal desde el evento actual o el contexto del usuario.
     */
    const sucursalId = Number(
      effectiveSucursalId ??
      calendars.selectedEvent?.sucursalId ??
      calendars.selectedEvent?.extendedProps?.sucursalId ??
      InfoUser?.sucursalid ??
      InfoUser?.SucursalId ??
      InfoUser?.empresaId
    )

    if (!Number.isFinite(sucursalId) || sucursalId <= 0) {
      setValidationErrorMessage('Debe seleccionar una sucursal valida antes de guardar.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    if (articuloId <= 0) {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarServicioValido ?? 'Debe seleccionar un servicio valido antes de guardar.')
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const params = {
      reservacionId: parseInt(calendars.selectedEvent.id),
      empresaId: InfoUser.empresaId,
      SucursalId: formData.sucursalId > 0 ? formData.sucursalId : sucursalId,
      ZonaId: Number(formData.EventType),
      tipoNegocio: TipoNegocios,
      title: formData.title,
      Articulo: articuloId,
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
      OperarioId: null,
      reservacion_Personal: {
        empresaID: InfoUser.empresaId,
        title: formData.title,
        descripcion: formData.description,
        operador: null
      }
    }

    await UpdateReservacion_Personal(params)

    const selectedService = Servicio.servicios?.find(x => Number(x.Id) === articuloId)
    const updatedServicePrice = Number(formData.price ?? getServicePrice(selectedService) ?? 0)
    const updatedServiceName = selectedService?.Nombre ?? calendars.selectedEvent?.servicioNombre ?? ''

    const calendarEvent = calendarApi?.getEventById?.(String(calendars.selectedEvent.id))

    if (calendarEvent) {
      const nextStart = new Date(formData.StartDate)
      const nextEnd = new Date(formData.EndDate)

      calendarEvent.setProp('title', formData.title)
      calendarEvent.setStart(nextStart)
      calendarEvent.setEnd(nextEnd)
      calendarEvent.setAllDay(Boolean(formData.allDay))
      calendarEvent.setExtendedProp('description', formData.description)
      calendarEvent.setExtendedProp('articulo', articuloId)
      calendarEvent.setExtendedProp('eventId', articuloId)
      calendarEvent.setExtendedProp('servicioId', articuloId)
      calendarEvent.setExtendedProp('servicioNombre', updatedServiceName)
      calendarEvent.setExtendedProp('servicioPrecio', updatedServicePrice)
      calendarEvent.setExtendedProp('precio', updatedServicePrice)
      calendarEvent.setExtendedProp('sucursalId', sucursalId)
      calendarEvent.setExtendedProp('zonaId', Number(formData.EventType))
      calendarEvent.setExtendedProp('operarioId', null)
    }

    if (typeof window !== 'undefined') {
      const storedCalendario = JSON.parse(localStorage.getItem('Calendario') ?? '[]')

      const updatedCalendario = Array.isArray(storedCalendario)
        ? storedCalendario.map((item: any) => {
            if (Number(item?.id) !== Number(calendars.selectedEvent?.id)) return item

            return {
              ...item,
              title: formData.title,
              description: formData.description,
              start: formData.StartDate,
              end: formData.EndDate,
              allDay: Boolean(formData.allDay),
              articulo: articuloId,
              eventId: articuloId,
              servicioId: articuloId,
              servicioNombre: updatedServiceName,
              servicioPrecio: updatedServicePrice,
              precio: updatedServicePrice,
              sucursalId,
              zonaId: Number(formData.EventType),
              extendedProps: {
                ...(item?.extendedProps ?? {}),
                description: formData.description,
                articulo: articuloId,
                eventId: articuloId,
                servicioId: articuloId,
                servicioNombre: updatedServiceName,
                servicioPrecio: updatedServicePrice,
                precio: updatedServicePrice,
                sucursalId,
                zonaId: Number(formData.EventType),
                operarioId: null
              }
            }
          })
        : storedCalendario

      localStorage.setItem('Calendario', JSON.stringify(updatedCalendario))
    }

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
   * Renderiza el pie de acciones usado por el formulario de reservación de servicio.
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
   * Actualiza el servicio seleccionado y recalcula el precio de la reservación.
   */
  /**
   * Manejador cuando el usuario elige un servicio del select.
   * - Resuelve el precio desde el catálogo usando `getServicePrice`.
   * - Actualiza `formData` con `EventType`, `articulo`, `price` y `Total`.
   * @param event Id numérico del servicio seleccionado
   */
  const handlerChangeServicio = (event: number) => {
    const Articulovalues = Servicio.servicios?.find(x => x.Id == event)
    const servicePrice = getServicePrice(Articulovalues)

    setFormData({ ...formData, EventType: event, articulo: event, QTY: 1, price: servicePrice, Total: servicePrice })
    SetVisibleTrueAlert(false)
    SetVisibleFalseAlert(false)
    setValidationErrorMessage('')
  }

  const handlerChangeSucursal = (sucursalId: number) => {
    /**
     * Manejador para cambiar la sucursal activa en el formulario.
     * - Marca que el usuario cambió la sucursal para evitar rehidrataciones
     *   automáticas posteriores.
     * - Resetea la selección de servicio/precio para evitar inconsistencias
     *   entre sucursales.
     * @param sucursalId Id numérico de la sucursal seleccionada
     */
    userChangedSucursalRef.current = true
    setSelectedSucursalId(sucursalId)

    setFormData(prev => ({
      ...prev,
      sucursalId,
      EventType: 0,
      articulo: 0,
      price: 0,
      Total: 0
    }))
    SetVisibleTrueAlert(false)
    SetVisibleFalseAlert(false)
    setValidationErrorMessage('')
  }

  /**
   * Renderiza el mensaje de validación de disponibilidad.
   * @returns Alerta de validación o `undefined`.
   */
  const alert = () => {
    if (VisibleFalseAlert) {
      return <Alert severity='error'>{ValidationErrorMessage || t?.Mensajes?.reservacionNoDisponible || 'Reservacion no Disponible'}</Alert>
    } else if (VisibleTrueAlert) {
      return <Alert severity='success'>{t?.Mensajes?.reservacionDisponible || 'Reservacion Disponible'}</Alert>
    }
  }

  /**
   * Muestra la ventana horaria disponible cuando el horario seleccionado no es válido.
   * @returns Bloque de ayuda de horario disponible o `undefined`.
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

  /**
   * Valida si el servicio y el rango horario seleccionados están disponibles.
   *
   * Retorna true si la validación fue exitosa, false si hay conflicto.
   */
  const performValidation = async (): Promise<boolean> => {
    // En edición se conserva el Id original; en creación se envía 0 según el contrato backend.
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
    const articuloId = getEffectiveServiceId(formData)

    const effectiveSucursalId = Number(formData.sucursalId ?? selectedSucursalId ?? 0)

    /**
     * Obtiene la sucursal desde el evento actual o el contexto del usuario.
     */
    const sucursalId = Number(
      effectiveSucursalId ??
      calendars.selectedEvent?.sucursalId ??
      calendars.selectedEvent?.extendedProps?.sucursalId ??
      InfoUser?.sucursalid ??
      InfoUser?.SucursalId ??
      InfoUser?.empresaId
    )

    if (articuloId <= 0) {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarServicioValidoAntesValidar || 'Debe seleccionar un servicio valido antes de validar.')
      SetVisibleTrueAlert(false)
      SetVisibleFalseAlert(true)

      return false
    }

    if (!Number.isFinite(sucursalId) || sucursalId <= 0) {
      setValidationErrorMessage(t?.Mensajes?.debeSeleccionarSucursalValida ?? 'Debe seleccionar una sucursal valida antes de validar.')
      SetVisibleTrueAlert(false)
      SetVisibleFalseAlert(true)

      return false
    }

    const params: any = {
      Id: reservationId,
      Empresaid: InfoUser.empresaId,
      SucursalId: effectiveSucursalId,

      // Para servicios ZonaId no se usa; enviar 0 para evitar validación de mesa
      ZonaId: 0,
      Articulo: articuloId,
      StartDate: FormateDate(formData.StartDate),
      EndDate: FormateDate(formData.EndDate),
      usuarioid: InfoUser.usuarioid,
      tipoNegocio: TipoNegocios,

      // Servicios sin operador no envían OperarioId; cuando sea profesional y requiera operario,
      // este componente debe utilizar la variante con selector de operador.
      OperarioId: null
    }

    const resp: any = await ValidReservacion(params)

    const isDisponible =
      resp?.disponible === true ||
      resp?.disponible === 1 ||
      resp?.disponible === '1' ||
      String(resp?.disponible).toLowerCase() === 'true'

    const selectedEventStart = calendars.selectedEvent?.start ? new Date(calendars.selectedEvent.start) : null
    const selectedEventEnd = calendars.selectedEvent?.end ? new Date(calendars.selectedEvent.end) : selectedEventStart

    // Si no cambió el horario original, se deja pasar aunque el backend devuelva ocupado.
    const matchesOriginalEditSlot =
      Boolean(calendars.selectedEvent && calendars.selectedEvent.title?.length) &&
      selectedEventStart !== null &&
      selectedEventEnd !== null &&
      selectedEventStart.getTime() === new Date(formData.StartDate).getTime() &&
      selectedEventEnd.getTime() === new Date(formData.EndDate).getTime() &&
      Number(calendars.selectedEvent?.articulo ?? calendars.selectedEvent?.eventId ?? 0) === articuloId

    if (isDisponible || matchesOriginalEditSlot) {
      setValidationErrorMessage('')
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)

      return true
    } else {
      setValidationErrorMessage(resp?.message || t?.Mensajes?.reservacionNoDisponible || 'Reservacion no Disponible')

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
              value={formData.sucursalId}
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
            <AppReactDatepicker
              selectsStart
              id='event-start-date'
              endDate={formData.EndDate as EventDateType}
              selected={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              filterDate={(date: Date) => Boolean(getServiceWindow((DisponibilidadRequest.data as DisponibilidadConfig) ?? null, date))}
              filterTime={(time: Date) => {
                if (!selectedWindow) return false

                const selectedTime = new Date(time)

                return selectedTime >= selectedWindow.start && selectedTime <= selectedWindow.end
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
                        // El switch de día completo convierte la reserva al rango completo del servicio.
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
              label={t?.DrawerAddReservaciones?.price ?? 'Price'}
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

export default AddEventSidebarServicios
