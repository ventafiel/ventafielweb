'use client'

/**
 * Componente cliente encargado de crear y editar mesas de reservaciones,
 * incluyendo la selección de sucursal, localidad, capacidad, precio y horarios disponibles.
 */
import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useParams } from 'next/navigation'

import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import {
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Typography,
  Box,
  Select,
  CircularProgress,
  Snackbar,
  Alert,
  useTheme
} from '@mui/material'

// Style Imports
import { TraduccionPages } from '@/utils/TraduccionPages'

//mport type { RestauranteType } from '@/types/apps/Reservaciones/restauranteTypes'

import {
  CreateReservaciones_Disponibles,
  GetDisponibilidad,
  UpdateReservacionDisponible,
  GetAllDisponibilidadIntervalo, GetUltimaMesa, PostCreateHorarioDisponibilidad, GetMesaDisponible, UpdateDisponibilidadDeHorario, DeleteReseatearHora, GetAllHorarioDisponibleMesa
} from '@/libs/ReservacionesApi/ReservacionesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'
import {
  readReservacionesSucursalContext,
  resolveReservacionesEmpresaId,
  writeReservacionesSucursalContext
} from '../Localidades/sucursalContext'
import { GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { normalizeReservacionesSucursalOptions, type SucursalOption } from '../Localidades/sucursalContext'





// Types
/**
 * Representa el estado controlado del formulario utilizado para crear o editar una mesa.
 */
type ArticulosType = {
  Nombre: string
  Descripcion: string
  Img_url: string
  Cantidad: number
  CantidadPersonas: number
  Localidad: number | ''
  Price: number
  Horarios?: string[]
  TiempoPromedio?: number
  TipoTiempo?: 'hora' | 'minuto'
}

/**
 * Contenedor de localidades/zonas disponibles para asignar al formulario.
 */
type Localidades = {

  /** Colección de localidades retornadas por el backend. */
  localidad?: { ID: number; Nombre: string }[]
}

/**
 * Props requeridas por el drawer de creación/edición de mesas.
 *
 * @property open Controla la visibilidad del drawer.
 * @property setOpen Setter externo para abrir/cerrar el drawer.
 *
 * Nota:
 * Este setter ahora es controlado desde el componente padre (TablaRestaurante)
 * cuando se edita una mesa, evitando que el modal dependa del ciclo de vida
 * de componentes hijos como el dropdown.
 */
type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: RestauranteType
  title: string
  onRefresh?: () => Promise<void> | void
}

/**
 * Respuesta utilizada para consultar los horarios disponibles de una mesa.
 */
export interface IGetMesaDisponible {

  /** Lista de horarios registrados para la mesa consultada. */
  horarioDisponible: HorarioDisponible[]
}

/**
 * Representa un horario específico y su estado de disponibilidad.
 */
export interface HorarioDisponible {
  Id: number
  MesaId: number
  EmpresaId: number
  Hora: string
  StatusMesa: string
}

/**
 * Modelo de mesa o zona que llega desde el backend.
 */
type RestauranteType = {
  id?: number;
  nombre?: string;
  descripcion?: string;
  cantidad?: number;
  cantidad_Persona?: number;
  localidad?: number;
  localizacion?: number | string;
  localizacionName?: string;
  zonaId?: number;
  zonaNombre?: string;
  precio?: number;
  horarios?: string[];
  duracion?: number;
  Duracion?: number;
  tiempoPromedio?: number;
  TiempoPromedio?: number;
  tipoTiempo?: 'hora' | 'minuto';
  TipoTiempo?: 'hora' | 'minuto';
  empresaId?: number;
  empresaid?: number;
  EmpresaId?: number;
  EmpresaID?: number;
  sucursalId?: number;
  SucursalId?: number;
  SucursalID?: number;
}

/**
 * Dialogo para crear o editar mesas, horarios y disponibilidad.
 */
const DialogCrearRestaurante = ({ open, setOpen, data, title, onRefresh }: RoleDialogProps) => {
  const { setCurrentStep } = useTour()
  const params = useParams()
  const InfoUser = JSON.parse(localStorage.getItem('Values')!)
  const storedSucursalContext = readReservacionesSucursalContext()
  const empresaPrincipalId = resolveReservacionesEmpresaId(Number(InfoUser.empresaId), Number(InfoUser.empresaId))
  const initialEmpresaId = resolveReservacionesEmpresaId(storedSucursalContext?.empresaId, empresaPrincipalId)
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])
  const [selectedEmpresaId, setSelectedEmpresaId] = useState<number>(initialEmpresaId)

  const sucursalPrincipal: SucursalOption = useMemo(() => ({
    empresaId: empresaPrincipalId,
    rnc: InfoUser?.rnc,
    nombre:
      InfoUser?.empresaName ??
      InfoUser?.empresa ??
      InfoUser?.nombreEmpresa ??
      'Sucursal principal'
  }), [empresaPrincipalId, InfoUser?.rnc, InfoUser?.empresaName, InfoUser?.empresa, InfoUser?.nombreEmpresa])

  const sucursalIdLocalidades = Number(selectedEmpresaId) > 0 ? Number(selectedEmpresaId) : undefined

  const DataRequest: any = UseFidelizacionHook(GetLocalida, {
    empresaId: empresaPrincipalId,
    ...(sucursalIdLocalidades ? { sucursalId: sucursalIdLocalidades } : {})
  })

  const theme = useTheme()

  // Estados
  const [Localidad, SetLocalidades] = useState<Localidades>({})
  const [tempSelectedHorario, setTempSelectedHorario] = useState<string[]>([])
  const [selectedOption, setSelectedOption] = useState<'hora' | 'minuto'>('minuto')
  const [tiempoPromedio, setTiempoPromedio] = useState<number>(0)
  const [tiempoConvertido, setTiempoConvertido] = useState<number | null>(null)
  const [horariosDisponibles, setHorariosDisponibles] = useState<string[]>([])
  const [horasDisponiblesHoy, setHorasDisponiblesHoy] = useState<{ inicio: string; fin: string } | null>(null)
  const [horariosStatus, setHorariosStatus] = useState<HorarioDisponible[]>([])
  const [isNewTimeCalculated, setIsNewTimeCalculated] = useState(false)

  // Estados de UI
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  /**
   * Localidades visibles según la sucursal seleccionada.
   *
   * Si el backend devuelve zonas de la empresa principal junto con las de una
   * sucursal hija, se filtra por `SucursalId` para que el dropdown no mezcle
   * localidades de distintas sucursales.
   */
  const localidadesDisponibles = useMemo(() => {
    const localidades = Localidad.localidad ?? []
    const selectedSucursal = Number(selectedEmpresaId)

    if (!Number.isFinite(selectedSucursal) || selectedSucursal <= 0) return localidades

    return localidades.filter((localidad: any) => {
      const localidadSucursalId = Number(
        localidad?.SucursalId ??
        localidad?.sucursalId ??
        localidad?.EmpresaId ??
        localidad?.empresaId ??
        0
      )

      if (localidadSucursalId > 0) return localidadSucursalId === selectedSucursal

      return false
    })
  }, [Localidad.localidad, selectedEmpresaId])

  /**
   * Normaliza textos eliminando acentos, espacios sobrantes y diferencias de mayúsculas.
   *
   * @param value Texto original a normalizar.
   * @returns Texto normalizado para comparaciones consistentes.
   */
  const normalizeText = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase()

  /**
   * Resuelve la empresa/sucursal real de la mesa en modo edición.
   *
   * Se implementa para soportar múltiples formatos de propiedades
   * (empresaId, empresaid, EmpresaId, etc.) provenientes del backend.
   *
   * Esto garantiza que el formulario cargue correctamente la sucursal
   * cuando se abre desde el flujo de edición.
   */
  const resolveMesaEmpresaId = useCallback((mesa?: RestauranteType) => {
    const candidates = [
      mesa?.empresaId,
      mesa?.empresaid,
      mesa?.EmpresaId,
      mesa?.EmpresaID,
      mesa?.sucursalId,
      mesa?.SucursalId,
      mesa?.SucursalID
    ]

    for (const candidate of candidates) {
      const parsed = Number(candidate)

      if (Number.isFinite(parsed) && parsed > 0) return parsed
    }

    return null
  }, [])

  /**
   * Resuelve la sucursal asociada a la mesa. Si la mesa viene de un registro antiguo
   * sin sucursal persistida, devolvemos null para no forzar un filtro que rompa la actualización.
   */
  const resolveMesaSucursalId = useCallback((mesa?: RestauranteType) => {
    const candidates = [
      mesa?.sucursalId,
      mesa?.SucursalId,
      mesa?.SucursalID
    ]

    for (const candidate of candidates) {
      const parsed = Number(candidate)

      if (Number.isFinite(parsed) && parsed > 0) return parsed
    }

    return null
  }, [])

  /**
   * Resuelve el ID de localidad aunque el backend entregue ID o nombre en distintas claves.
   *
   * @param mesa Mesa recibida desde el backend, usada para comparar localidad/zona.
   * @returns ID de la localidad encontrada o cadena vacía cuando no hay opciones disponibles.
   */
  const resolveLocalidadId = useCallback((mesa?: RestauranteType) => {
    if (!localidadesDisponibles || localidadesDisponibles.length === 0) return ''

    const availableIds = new Set(localidadesDisponibles.map(loc => Number(loc.ID)))

    const numericCandidates = [
      mesa?.localidad,
      Number(mesa?.localizacion),
      mesa?.zonaId
    ]

    for (const candidate of numericCandidates) {
      const parsed = Number(candidate)

      if (Number.isFinite(parsed) && parsed > 0 && availableIds.has(parsed)) return parsed
    }

    const nameCandidates = [mesa?.localizacionName, String(mesa?.localizacion ?? ''), mesa?.zonaNombre]
      .map(value => String(value ?? '').trim())
      .filter(Boolean)

    for (const nameCandidate of nameCandidates) {
      const normalizedCandidate = normalizeText(nameCandidate)
      const match = localidadesDisponibles.find(loc => normalizeText(loc.Nombre) === normalizedCandidate)

      if (match) return Number(match.ID)
    }

    return localidadesDisponibles[0].ID
  }, [localidadesDisponibles])

  /**
   * Deriva la unidad y el valor del tiempo promedio desde la duración del backend o desde los horarios existentes.
   *
   * @param mesa Mesa recibida en modo edición.
   * @param horarios Horarios disponibles utilizados para inferir la duración cuando el backend no la envía.
   * @returns Objeto con unidad seleccionada y valor calculado.
   */
  const resolveTiempoPromedio = useCallback((mesa?: RestauranteType, horarios: string[] = []) => {
    const explicitType = mesa?.tipoTiempo ?? mesa?.TipoTiempo
    const durationCandidates = [mesa?.tiempoPromedio, mesa?.TiempoPromedio, mesa?.duracion, mesa?.Duracion]

    for (const candidate of durationCandidates) {
      const parsed = Number(candidate)

      if (Number.isFinite(parsed) && parsed > 0) {
        if (explicitType === 'hora') return { option: 'hora' as const, value: Math.max(1, Math.round(parsed / 60)) }
        if (explicitType === 'minuto') return { option: 'minuto' as const, value: parsed }
        if (parsed % 60 === 0) return { option: 'hora' as const, value: parsed / 60 }

        return { option: 'minuto' as const, value: parsed }
      }
    }

    if (horarios.length >= 2) {
      const [firstHour, firstMinute] = horarios[0].split(':').map(Number)
      const [secondHour, secondMinute] = horarios[1].split(':').map(Number)
      const diffMinutes = (secondHour * 60 + secondMinute) - (firstHour * 60 + firstMinute)

      if (Number.isFinite(diffMinutes) && diffMinutes > 0) {
        if (diffMinutes % 60 === 0) return { option: 'hora' as const, value: diffMinutes / 60 }

        return { option: 'minuto' as const, value: diffMinutes }
      }
    }

    return { option: 'minuto' as const, value: 0 }
  }, [])

  const mesaSucursalId = resolveMesaSucursalId(data)
  const sucursalIdParaConsulta = mesaSucursalId ?? selectedEmpresaId
  const sucursalIdParaPersistir = selectedEmpresaId

  /**
   * Determina los identificadores que se enviarán al backend al persistir la mesa.
   *
   * Reglas:
   * - `empresaIdParaPersistir` debe apuntar siempre a la empresa raíz cuando la
   *   `selectedEmpresaId` representa una sucursal hija. Esto conserva la relación
   *   con la empresa madre en los endpoints que esperan el `empresaid` raíz.
   * - `sucursalIdParaPersistir` se usa únicamente cuando la operación debe quedar
   *   asociada a una sucursal concreta (filtrado en backend). Se envía sólo cuando
   *   corresponde.
   */
  const empresaIdParaPersistir =
    Number(selectedEmpresaId) > 0 && Number(selectedEmpresaId) !== Number(empresaPrincipalId)
      ? empresaPrincipalId
      : Number(selectedEmpresaId) || empresaPrincipalId

  /**
   * Valores iniciales del formulario, calculados a partir de la data recibida en modo edición.
   */
  const initialData: ArticulosType = {
    Nombre: data?.nombre || '',
    Descripcion: data?.descripcion || '',
    Img_url: '',
    Cantidad: data?.cantidad || 0,
    CantidadPersonas: data?.cantidad_Persona || 0,
    Localidad: '',
    Price: data?.precio || 0,
    Horarios: data?.horarios || [],
    TiempoPromedio: data?.tiempoPromedio || 0,
    TipoTiempo: data?.tipoTiempo || 'minuto'
  }

  const [formData, setFormData] = useState<ArticulosType>(initialData)

  /**
   * Clave de hidratación para evitar rehidratar el formulario varias veces
   * cuando el drawer se abre sucesivamente (por ejemplo al editar varias mesas).
   * Se compara `edit-{id}` vs `create` y solo permite la hidratación inicial una vez
   * por apertura/registro para respetar cambios manuales del usuario.
   */
  const mesaHydrationKeyRef = useRef<string | null>(null)

  // Efectos
  /**
   * Sincroniza el paso del tour según el modo del formulario: creación o edición.
   */
  useEffect(() => {
    if (open && data == undefined) setCurrentStep(10)
    else if (open) setCurrentStep(14)
  }, [open, data, setCurrentStep])

  /**
   * Actualiza las localidades disponibles cuando cambia la respuesta del hook de datos.
   */
  useEffect(() => {
    SetLocalidades(DataRequest.data as Localidades)
  }, [DataRequest.data])

  /**
   * Sincroniza la data de la mesa cada vez que se abre el drawer.
   *
   * Esto evita que el formulario conserve datos viejos o vacíos cuando el componente
   * ya estaba montado y luego se intenta editar una mesa diferente.
   */
  useEffect(() => {
    if (!open) {
      mesaHydrationKeyRef.current = null

      return
    }

    const hydrationKey = data?.id ? `edit-${data.id}` : 'create'

    if (mesaHydrationKeyRef.current === hydrationKey) return

    // Si hay localidades cargadas, asegura que el valor de Localidad sea válido (number o '')
    let localidadValida: number | '' = ''

    if (localidadesDisponibles && localidadesDisponibles.length > 0) {
      const resolved = resolveLocalidadId(data)

      localidadValida = typeof resolved === 'number' && !isNaN(resolved) ? resolved : ''
    }

    setFormData({
      Nombre: data?.nombre || '',
      Descripcion: data?.descripcion || '',
      Img_url: '',
      Cantidad: data?.cantidad || 0,
      CantidadPersonas: data?.cantidad_Persona || 0,
      Localidad: localidadValida,
      Price: data?.precio || 0,
      Horarios: data?.horarios || [],
      TiempoPromedio: data?.tiempoPromedio || data?.TiempoPromedio || data?.duracion || data?.Duracion || 0,
      TipoTiempo: data?.tipoTiempo || data?.TipoTiempo || 'minuto'
    })

    const mesaEmpresaId = resolveMesaEmpresaId(data)

    if (mesaEmpresaId && Number(selectedEmpresaId) !== Number(mesaEmpresaId)) {
      setSelectedEmpresaId(mesaEmpresaId)
    }

    mesaHydrationKeyRef.current = hydrationKey
  }, [open, data, resolveMesaEmpresaId, selectedEmpresaId, localidadesDisponibles, resolveLocalidadId])

  /**
   * Asegura un contexto inicial válido sin pisar la sucursal seleccionada previamente.
   */
  useEffect(() => {
    if (!storedSucursalContext?.empresaId && Number.isFinite(empresaPrincipalId) && empresaPrincipalId > 0) {
      writeReservacionesSucursalContext({
        empresaId: empresaPrincipalId,
        rnc: InfoUser?.rnc,
        nombre: InfoUser?.empresaName ?? InfoUser?.empresa ?? InfoUser?.nombreEmpresa ?? 'Sucursal principal'
      })
    }
  }, [InfoUser?.empresa, InfoUser?.empresaName, InfoUser?.nombreEmpresa, InfoUser?.rnc, empresaPrincipalId, storedSucursalContext?.empresaId])

  /**
   * Carga las sucursales activas y evita actualizar estado cuando el componente ya fue desmontado.
   */
  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: InfoUser?.empresaId })

        if (!isMounted) return

        setSucursales(
          normalizeReservacionesSucursalOptions(response, {
            empresaId: empresaPrincipalId,
            rnc: InfoUser?.rnc,
            nombre:
              InfoUser?.empresaName ??
              InfoUser?.empresa ??
              InfoUser?.nombreEmpresa ??
              'Sucursal principal'
          })
        )
      } catch {
        if (!isMounted) return

        setSucursales(
          normalizeReservacionesSucursalOptions([], {
            empresaId: empresaPrincipalId,
            rnc: InfoUser?.rnc,
            nombre:
              InfoUser?.empresaName ??
              InfoUser?.empresa ??
              InfoUser?.nombreEmpresa ??
              'Sucursal principal'
          })
        )
      }
    }

    void loadSucursales()

    return () => { isMounted = false }
  }, [InfoUser?.empresaId, InfoUser?.rnc, InfoUser?.empresaName, InfoUser?.empresa, InfoUser?.nombreEmpresa, empresaPrincipalId])

  /**
   * Guarda en contexto la sucursal seleccionada por el usuario.
   */
  useEffect(() => {
    const hasPrincipalFromBackend = sucursales.some(s => Number(s.empresaId) === Number(empresaPrincipalId))

    const sucursalesConPrincipal = hasPrincipalFromBackend
      ? sucursales
      : [
          sucursalPrincipal,
          ...sucursales.filter(s => Number(s.empresaId) !== Number(empresaPrincipalId))
        ]

    const selected = sucursalesConPrincipal.find(s => Number(s.empresaId) === Number(selectedEmpresaId))

    if (selected) writeReservacionesSucursalContext(selected)
  }, [selectedEmpresaId, sucursales, empresaPrincipalId, sucursalPrincipal])

  /**
   * Asigna la localidad correcta al formulario cuando el drawer abre y ya existen localidades cargadas.
   */
  useEffect(() => {
    const localidades = localidadesDisponibles

    if (open && data) {
      const localidadId = resolveLocalidadId(data)

      setFormData(prev => ({
        ...prev,
        Localidad: localidades.some(x => Number(x.ID) === Number(localidadId))
          ? Number(localidadId)
          : 0
      }))
    }
  }, [open, data, localidadesDisponibles, resolveLocalidadId])

  /**
   * Carga los horarios del día actual y, en modo edición, sincroniza la disponibilidad existente.
   */
  useEffect(() => {
        /**
         * Obtiene el rango de horario disponible para el día actual según la sucursal seleccionada.
         */
        const determinarHorasDiaActual = async () => {
      try {
        const diasSemana = [
          'Domingo', 'Lunes', 'Martes', 'Miercoles',
          'Jueves', 'Viernes', 'Sabado'
        ]

        const hoy = new Date()
        const diaActual = diasSemana[hoy.getDay()]

        const datosDisponibilidad = await GetDisponibilidad({
          empresaId: empresaIdParaPersistir,
          ...(sucursalIdParaConsulta ? { sucursalId: sucursalIdParaConsulta } : {})
        })

        if (datosDisponibilidad?.horario?.length > 0) {
          const horarioHoy = datosDisponibilidad.horario[0]

          const horasDelDia = {
            inicio: horarioHoy[`HoraInicio_${diaActual}`],
            fin: horarioHoy[`HoraFin_${diaActual}`]
          }

          setHorasDisponiblesHoy(horasDelDia)

        } else {
          setErrorMessage(`No se encontraron horarios para ${diaActual}`)
        }
      } catch (error) {
        console.error('Error al obtener las horas disponibles:', error)
        setErrorMessage('No se pudieron obtener los horarios disponibles')
      }
    }

    /**
     * Carga los horarios ya registrados de la mesa cuando el formulario está en modo edición.
     */
    const cargarHorariosEdicion = async () => {
      try {
        await determinarHorasDiaActual()

          if (data?.id) {
          const mesaId = data.id

          let mesaDisponible: any = null

          try {
            mesaDisponible = await GetAllHorarioDisponibleMesa(
              {
                empresaId: empresaIdParaPersistir,
                ...(sucursalIdParaConsulta ? { sucursalId: sucursalIdParaConsulta } : {})
              },
              mesaId
            )
          } catch (err) {
            mesaDisponible = null
          }

          if (!mesaDisponible || (!Array.isArray(mesaDisponible) && !Array.isArray(mesaDisponible?.horarioDisponible))) {
            try {
              mesaDisponible = await GetMesaDisponible(
                {
                  empresaId: empresaIdParaPersistir,
                  ...(sucursalIdParaConsulta ? { sucursalId: sucursalIdParaConsulta } : {})
                },
                mesaId
              )
            } catch (err) {
              console.error('GetMesaDisponible failed in edit load:', err)
              mesaDisponible = null
            }
          }

          const horarioArray = Array.isArray(mesaDisponible)
            ? mesaDisponible
            : Array.isArray(mesaDisponible?.horarioDisponible)
              ? mesaDisponible.horarioDisponible
              : []

          if (horarioArray.length > 0) {
            setHorariosStatus(horarioArray)

            const horariosFormateados = horarioArray
              .map((h: any) => (h && typeof h.Hora === 'string' ? h.Hora.substring(0, 5) : null))
              .filter((s: string | null): s is string => s !== null)

            setHorariosDisponibles(horariosFormateados)

            const resolvedDuration = resolveTiempoPromedio(data, horariosFormateados)

            setSelectedOption(resolvedDuration.option)
            setTiempoPromedio(resolvedDuration.value)

            const horariosNoDisponibles = horariosFormateados.filter((h: string) =>
              horarioArray.find((hs: any) => hs && typeof hs.Hora === 'string' && hs.Hora.substring(0, 5) === h)?.StatusMesa === 'ND'
            )

            setTempSelectedHorario(horariosNoDisponibles)
          } else {
            setHorariosStatus([])
            setHorariosDisponibles([])
            setTempSelectedHorario([])
          }
        } else {
          setHorariosStatus([])
          setHorariosDisponibles([])
          setTempSelectedHorario([])
          setSelectedOption('minuto')
          setTiempoPromedio(0)
        }
      } catch (error) {
        console.error('Error al cargar horarios en modo edición:', error)
        setErrorMessage('No se pudieron cargar los horarios existentes')
      }
    }

    if (open) {
      cargarHorariosEdicion()
      setIsNewTimeCalculated(false)
    }
  }, [open, data, selectedEmpresaId, resolveTiempoPromedio, mesaSucursalId, sucursalIdParaConsulta])

  // Funciones
  /**
   * Convierte el tiempo promedio a minutos para calcular la disponibilidad.
   *
   * @param tiempo Valor numérico capturado por el usuario.
   * @param tipo Unidad seleccionada para interpretar el tiempo.
   * @returns Tiempo equivalente en minutos.
   */
  const convertirTiempo = (tiempo: number, tipo: 'hora' | 'minuto'): number => {
    return tipo === 'hora' ? tiempo * 60 : tiempo
  }

  const normalizarHoraParaIntervalo = (valor: string | null | undefined): string | null => {
    const texto = String(valor ?? '').trim()
    const isoMatch = texto.match(/T(\d{2}:\d{2})(?::\d{2})?/)?.[1]
    const timeMatch = texto.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/)
    const normalizedTime = isoMatch ?? (timeMatch ? `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}` : null)

    return normalizedTime ? `${normalizedTime}:00` : null
  }

  /**
   * Calcula los horarios disponibles según la duración seleccionada y el rango del día actual.
   *
   * Actualiza la lista de horarios mostrados en pantalla y marca si se recalculó el tiempo en edición.
   */
  const calcularTiempoConvertido = async () => {
    setErrorMessage(null)

    if (!horasDisponiblesHoy) {
      setErrorMessage('No hay horarios disponibles para hoy')

      return
    }

    const valorConvertido = convertirTiempo(tiempoPromedio, selectedOption)

    setTiempoConvertido(valorConvertido)

    try {
      setIsLoading(true)

      const todayDate = new Date().toISOString().split('T')[0]
      const horaInicio = normalizarHoraParaIntervalo(horasDisponiblesHoy.inicio)
      const horaFin = normalizarHoraParaIntervalo(horasDisponiblesHoy.fin)

      if (!horaInicio || !horaFin) {
        setErrorMessage('El horario base no tiene un formato válido')

        return
      }

      const horaInicioIso = `${todayDate}T${horaInicio}.000Z`
      const horaFinIso = `${todayDate}T${horaFin}.000Z`

      const result = await GetAllDisponibilidadIntervalo({
        IntervaloMinutos: valorConvertido,
        HoraInicio: horaInicioIso,
        HoraFin: horaFinIso
      })

      const horariosFormateados = result.map((horario: any) => horario.substring(0, 5))

      if (horariosFormateados.length === 0) {
        setErrorMessage('No hay horarios disponibles con el tiempo seleccionado')
      } else {
        setHorariosDisponibles(horariosFormateados)
        setTempSelectedHorario([])

        if (data?.id) {

          setHorariosStatus([])

          setIsNewTimeCalculated(true)
        }
      }
    } catch (error) {
      console.error('Error al obtener horarios:', error)
      setErrorMessage('No se pudieron obtener los horarios disponibles')
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Alterna la selección de horarios para marcar disponibilidad o no disponibilidad.
   *
   * @param hora Hora seleccionada en formato HH:mm.
   */
  const handleHorarioClick = (hora: string) => {
    if (data?.id && !isNewTimeCalculated) {
      setTempSelectedHorario(prev =>
        prev.includes(hora)
          ? prev.filter(h => h !== hora)
          : [...prev, hora]
      )
    } else if (!data?.id) {
      // En modo creación, permitir seleccionar horarios
      setTempSelectedHorario(prev =>
        prev.includes(hora)
          ? prev.filter(h => h !== hora)
          : [...prev, hora]
      )
    }
  }

  /**
   * Persiste la mesa y sincroniza los horarios relacionados en creación o edición.
   *
   * En edición actualiza la mesa y sus horarios existentes o reemplaza los horarios cuando se recalcula el tiempo.
   * En creación guarda la mesa, registra sus horarios disponibles y marca como no disponibles los seleccionados.
   */
  const handleCreate = async () => {
    // Validar que se hayan calculado los horarios antes de crear/editar
    if (horariosDisponibles.length === 0) {
      setErrorMessage('Debe calcular los horarios disponibles antes de proceder')

      return
    }

    const tiempoConvertido = convertirTiempo(tiempoPromedio, selectedOption)

    const mesaParams = {
      Id: data?.id,
      empresaid: empresaIdParaPersistir,
      empresaId: empresaIdParaPersistir,
      ...(sucursalIdParaPersistir ? { SucursalId: sucursalIdParaPersistir } : {}),
      Nombre: formData.Nombre,
      Descripcion: formData.Descripcion,
      ImgUrl: formData.Img_url,
      Cantidad: formData.Cantidad,
      CantidadPersona: formData.CantidadPersonas,
      Localidad: formData.Localidad || localidadesDisponibles?.[0]?.ID,
      Price: formData.Price,
      Horarios: data?.id && !isNewTimeCalculated ? tempSelectedHorario : horariosDisponibles,
      TiempoPromedio: tiempoConvertido,
      TipoTiempo: selectedOption,
      usuarioid: InfoUser.usuarioid
    }

    try {
      setIsLoading(true)

      if (data?.id) {
        await UpdateReservacionDisponible(mesaParams)

        const currentHorarios = horariosStatus
          .map(horario => horario.Hora.substring(0, 5))
          .sort()

          const recalculatedHorarios = [...horariosDisponibles].sort()

          const horariosNoCambiaron =
          currentHorarios.length === recalculatedHorarios.length &&
          currentHorarios.every((hora, index) => hora === recalculatedHorarios[index])

        if (!isNewTimeCalculated || horariosNoCambiaron) {
          // Actualizar horarios existentes sin recrear registros cuando el conjunto no cambió.
          for (const horario of horariosStatus) {
            const horaFormateada = horario.Hora.substring(0, 5)
            const nuevoStatus = tempSelectedHorario.includes(horaFormateada) ? 'ND' : 'D'

            if (horario.StatusMesa !== nuevoStatus) {
              await UpdateDisponibilidadDeHorario({
                  Id: horario.Id,
                  horaStatus: nuevoStatus,
                  empresaId: empresaIdParaPersistir,
                  ...(sucursalIdParaPersistir ? { sucursalId: sucursalIdParaPersistir } : {})
                })
            }
          }
        } else {
          // Eliminar horarios anteriores
          const deleteSuccess = await DeleteReseatearHora({
            empresaid: empresaIdParaPersistir,
            mesasId: data.id,
            usuarioid: InfoUser.usuarioid,
            ...(sucursalIdParaPersistir ? { sucursalId: sucursalIdParaPersistir } : {})
          })

          if (!deleteSuccess) {
            throw new Error('No se pudieron eliminar los horarios anteriores')
          }

          // Crear nuevos horarios
          const horariosNuevosNoSeleccionados = horariosDisponibles

          if (horariosNuevosNoSeleccionados.length > 0) {
            const disponibilidadD = horariosNuevosNoSeleccionados.map(horario => {
              //const [horas, minutos] = horario.split(':')

              return `${new Date().toISOString().split('T')[0]}T${horario}:00.000Z`
            })

            await PostCreateHorarioDisponibilidad({
              mesaId: data.id,
              empresaId: empresaIdParaPersistir,
              ...(sucursalIdParaPersistir ? { sucursalId: sucursalIdParaPersistir } : {}),
              disponibilidadIntervalo: disponibilidadD,
              status: 'D'
            })

          }
        }
      } else {
        await CreateReservaciones_Disponibles(mesaParams)
        const ultimaMesa = await GetUltimaMesa(empresaIdParaPersistir)
        const mesaId = ultimaMesa.MesaID
        const hoy = new Date()

        // Usar la misma lógica que funciona en edición
        // Crear todos los horarios como disponibles primero
        const disponibilidadD = horariosDisponibles.map(horario => {
          return `${hoy.toISOString().split('T')[0]}T${horario}:00.000Z`
        })

        await PostCreateHorarioDisponibilidad({
          mesaId: mesaId,
          empresaId: empresaIdParaPersistir,
          ...(sucursalIdParaPersistir ? { sucursalId: sucursalIdParaPersistir } : {}),
          disponibilidadIntervalo: disponibilidadD,
          status: 'D'
        })

        // Luego actualizar los horarios seleccionados como no disponibles
        // Primero necesitamos obtener los horarios creados para tener sus IDs
        if (tempSelectedHorario.length > 0) {
          const mesaDisponible = await GetMesaDisponible(
            {
              empresaId: empresaIdParaPersistir,
              ...(sucursalIdParaPersistir ? { sucursalId: sucursalIdParaPersistir } : {})
            },
            mesaId
          )

          if (mesaDisponible?.horarioDisponible?.length > 0) {
            for (const horarioSeleccionado of tempSelectedHorario) {
              // Buscar el horario en la respuesta de la API
              const horarioEncontrado: HorarioDisponible | undefined = mesaDisponible.horarioDisponible.find(
                (h: HorarioDisponible) =>
                  h.Hora.substring(0, 5) === horarioSeleccionado
              )

              if (horarioEncontrado) {
                await UpdateDisponibilidadDeHorario({
                      Id: horarioEncontrado.Id,
                      horaStatus: 'ND',
                      empresaId: empresaIdParaPersistir,
                      ...(sucursalIdParaPersistir ? { sucursalId: sucursalIdParaPersistir } : {})
                    })
              }
            }
          }
        }

      }

      await onRefresh?.()
      handleClose()

      return
    } catch (error) {
      setErrorMessage('Error al procesar la operación de reservación')
      console.error('Error en handleCreate:', error)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Cierra el drawer y reinicia el estado del formulario.
   *
   * Nota importante:
   * Este método es llamado desde el botón de cerrar o acciones explícitas del usuario.
   *
   * En el flujo anterior (cuando el modal vivía dentro del dropdown),
   * este cierre podía ejecutarse inmediatamente por eventos de desmontaje.
   *
   * Ahora, al ser controlado desde el componente padre, el cierre es estable
   * y no interfiere con la apertura del modal.
   */
  const handleClose = () => {
    setOpen(false)
    setFormData({
      Nombre: '',
      Descripcion: '',
      Img_url: '',
      Cantidad: 0,
      CantidadPersonas: 0,
      Localidad: '',
      Price: 0,
      Horarios: [],
      TiempoPromedio: 0,
      TipoTiempo: 'minuto'
    })
    setTempSelectedHorario([])
    setTiempoPromedio(0)
    setTiempoConvertido(null)
    setHorariosDisponibles([])
    setHorariosStatus([])
    setErrorMessage(null)
    setIsNewTimeCalculated(false)
    setSelectedOption('minuto')
    setCurrentStep(data == undefined ? 11 : 15)
  }

  /**
   * Evita el submit nativo y ejecuta el flujo de guardado controlado.
   *
   * @param e Evento submit del formulario.
   */
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    handleCreate()
  }

  const hasPrincipalFromBackend = sucursales.some(s => Number(s.empresaId) === Number(empresaPrincipalId))

  const sucursalesConPrincipal = hasPrincipalFromBackend
    ? sucursales
    : [
        sucursalPrincipal,
        ...sucursales.filter(s => Number(s.empresaId) !== Number(empresaPrincipalId))
      ]


  //  Asegurar que el valor de sucursal y localidad siempre esté en la lista
  const sucursalIds = sucursalesConPrincipal.map(s => Number(s.empresaId))
  const sucursalValue = sucursalIds.includes(Number(selectedEmpresaId)) ? Number(selectedEmpresaId) : 0

  const localidades = localidadesDisponibles
  const localidadIds = localidades.map(x => Number(x.ID))
  const localidadValue = localidadIds.includes(Number(formData.Localidad)) ? Number(formData.Localidad) : 0


  // Renderizado
  return (
    <>
    {/**
    * Drawer principal que contiene el formulario.
    *
    * Nota:
    * Este componente ahora depende de un estado controlado desde el padre
    * (TablaRestaurante) en el flujo de edición, evitando cierres inesperados
    * provocados por componentes intermedios como dropdowns o poppers.
    */}
      <Drawer
        open={open}
        anchor='right'
        variant='temporary'
        onClose={(_, reason) => {
          if (reason === 'backdropClick') return

          handleClose()
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
      >
        <div className='flex items-center justify-between plb-5 pli-6'>
          <Typography variant='h5'>
            {title || (data?.id ? TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.editarMesa ?? TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.botonModificar ?? 'Editar Mesa' : TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.botonCrear ?? 'Crear Mesa')}
          </Typography>
          <IconButton onClick={handleClose}>
            <i className='tabler-x text-textPrimary' />
          </IconButton>
        </div>
        <Divider />
        <div className={data == undefined ? 'step-11' : 'step-15'}>
          <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>
                {TraduccionPages(params)?.Reseervaciones?.ConfiguracionLocalidades?.sucursal ?? 'Sucursal'}
              </Typography>
              <CustomTextField
                select
                value={sucursalValue}
                onChange={e => setSelectedEmpresaId(Number(e.target.value))}
                sx={{ minWidth: 200 }}
                disabled={sucursalesConPrincipal.length === 0}
              >
                {sucursalesConPrincipal.length === 0 ? (
                  <MenuItem value={0}>No hay sucursales</MenuItem>
                ) : (
                  sucursalesConPrincipal.map(s => (
                    <MenuItem key={s.empresaId} value={Number(s.empresaId)}>{s.nombre || `Sucursal ${s.empresaId}`}</MenuItem>
                  ))
                )}
              </CustomTextField>
            </div>

            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.localizacion}
              variant='outlined'
              select
              fullWidth
              value={localidadValue}
              disabled={localidades.length === 0}
              onChange={e =>
                setFormData({
                  ...formData,
                  Localidad: Number(e.target.value)
                })
              }
            >
              <MenuItem value={0}>
                {localidades.length > 0 ? (TraduccionPages(params)?.Reseervaciones?.ConfiguracionLocalidades?.seleccionaZona ?? 'Seleccione una zona') : (TraduccionPages(params)?.Reseervaciones?.ConfiguracionLocalidades?.noHayZonasDisponibles ?? 'No hay zonas disponibles')}
              </MenuItem>

              {localidades.map(x => (
                <MenuItem key={x.ID} value={Number(x.ID)}>
                  {x.Nombre}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.nombre}
              variant='outlined'
              fullWidth
              value={formData.Nombre}
              onChange={e => setFormData({ ...formData, Nombre: e.target.value })}
            />
            {/* <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo}
              variant='outlined'
              fullWidth
              value={formData.Descripcion}
              onChange={e => setFormData({ ...formData, Descripcion: e.target.value })}
            /> */}
            {/*<CustomTextField
              label={'Cantidad de Sillas'}
              variant='outlined'
              fullWidth
              type='number'
              value={formData.Cantidad}
              onChange={e => setFormData({ ...formData, Cantidad: Number(e.target.value) })}
            />*/}
            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.capacidadPersonas ?? 'Capacidad de personas'}
              variant='outlined'
              fullWidth
              type='text'
              value={formatNumberInput(formData.CantidadPersonas)}
              onChange={e => setFormData({ ...formData, CantidadPersonas: parseNumberInput(e.target.value) })}
            />
            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio}
              variant='outlined'
              type='text'
              fullWidth
              value={formatNumberInput(formData.Price)}
              onChange={e => setFormData({ ...formData, Price: parseNumberInput(e.target.value) })}
            />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Select
                fullWidth
                value={selectedOption}
                onChange={(e) => setSelectedOption(e.target.value as 'hora' | 'minuto')}
                sx={{
                  '& .MuiSelect-select': {
                    paddingTop: '14px',
                    paddingBottom: '10px'
                  }
                }}
              >
                  <MenuItem value="hora">{TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.hora ?? 'Hora'}</MenuItem>
                  <MenuItem value="minuto">{TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.minuto ?? 'Minuto'}</MenuItem>
              </Select>
              <CustomTextField
                fullWidth
                label={TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.tiempoPromedio ?? 'Tiempo Promedio'}
                variant='outlined'
                type='text'
                value={formatNumberInput(tiempoPromedio)}
                onChange={(e) => setTiempoPromedio(parseNumberInput(e.target.value))}
              />
            </Box>
            <Button
              variant='outlined'
              color='primary'
              onClick={calcularTiempoConvertido}
              disabled={isLoading}
              sx={{ mt: 2 }}
            >
              {isLoading ? <CircularProgress size={24} /> : (TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.calcularTiempo ?? 'Calcular Tiempo')}
            </Button>

            {tiempoConvertido !== null && (
              <Typography variant='body1' color='primary' sx={{ mt: 2 }}>
                Tiempo Convertido: {tiempoConvertido} minutos
              </Typography>
            )}

            {horariosDisponibles.length > 0 && (
              <Box>
                <Typography variant='subtitle1' sx={{ mb: 1 }}>
                  {data?.id ? (TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.horariosExistentes ?? 'Horarios Existentes') : (TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.horariosDisponibles ?? 'Horarios Disponibles')}
                </Typography>
                <Typography variant='body2' sx={{ mb: 2, color: 'text.secondary' }}>
                  {data?.id && !isNewTimeCalculated
                    ? (TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.horariosInstrucciones ?? 'Haga clic en los horarios para marcarlos como no disponibles (rojo)')
                    : (TraduccionPages(params)?.Reseervaciones?.ConfiguracionMesa?.horariosInstruccionesDisponibles ?? 'Haga clic en los horarios para marcarlos como no disponibles (rojo). Los horarios sin seleccionar estarán disponibles.')
                  }
                </Typography>
                <Box sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1.5,
                  justifyContent: 'flex-start'
                }}>
                  {horariosDisponibles.map((hora, index) => {
                    const isNotActive = tempSelectedHorario.includes(hora)
                    const isClickable = (data?.id && !isNewTimeCalculated) || !data?.id

                    return (
                      <Box
                        key={index}
                        sx={{
                          width: 60,
                          height: 40,
                          border: '2px solid',
                          borderColor: isNotActive ? '#ed5a5a' : 'grey.400',
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: isClickable ? 'pointer' : 'not-allowed',
                          backgroundColor: isNotActive ? '#f48fb1' : theme.palette.background.default,
                          color: isNotActive ? 'white' : 'black.900',
                          opacity: isClickable ? 1 : 0.6,
                          pointerEvents: isClickable ? 'auto' : 'none',
                          '&:hover': isClickable ? {
                            borderColor: '#d32f2f',
                            backgroundColor: '#f48fb1',
                            color: 'white'
                          } : {}
                        }}
                        onClick={() => handleHorarioClick(hora)}
                      >
                        <Typography variant='body2' sx={{ fontSize: '0.8rem' }}>{hora}</Typography>
                      </Box>
                    )
                  })}
                </Box>
              </Box>
            )}

            <div className='flex items-center justify-center gap-4'>
              <Button
                variant='tonal'
                color='error'
                onClick={handleClose}
              >
                {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
              </Button>
              <Button
                variant='contained'
                type='submit'
                disabled={isLoading}
              >
                {data?.id
                  ? (TraduccionPages(params)?.Reseervaciones?.ConfiguracionDropDown?.modificar ?? 'Editar')
                  : TraduccionPages(params).Compras.CategoriaDrawer.add}
              </Button>
            </div>
          </form>
        </div>
      </Drawer>

      <Snackbar
        open={!!errorMessage}
        autoHideDuration={6000}
        onClose={() => setErrorMessage(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setErrorMessage(null)}
          severity="error"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  )
}

export default DialogCrearRestaurante
