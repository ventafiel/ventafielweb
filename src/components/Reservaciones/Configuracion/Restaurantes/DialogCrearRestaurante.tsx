'use client'

/**
 * Componente cliente encargado de crear y editar mesas de reservaciones,
 * incluyendo la selección de sucursal, localidad, capacidad, precio y horarios disponibles.
 */
import { useState, useEffect, useCallback } from 'react'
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
  GetAllDisponibilidadIntervalo, GetUltimaMesa, PostCreateHorarioDisponibilidad, GetMesaDisponible, UpdateDisponibilidadDeHorario, DeleteReseatearHora
} from '@/libs/ReservacionesApi/ReservacionesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'
import {
  readReservacionesSucursalContext,
  resolveReservacionesEmpresaId,
  writeReservacionesSucursalContext
} from '../Localidades/sucursalContext'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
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
}

/**
 * Dialogo para crear o editar mesas, horarios y disponibilidad.
 */
const DialogCrearRestaurante = ({ open, setOpen, data, title, onRefresh }: RoleDialogProps) => {
  const { setCurrentStep } = useTour()
  const params = useParams()
  const InfoUser = JSON.parse(localStorage.getItem('Values')!)
  const storedSucursalContext = readReservacionesSucursalContext()
  const activeEmpresaId = resolveReservacionesEmpresaId(storedSucursalContext?.empresaId, Number(InfoUser.empresaId))
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])
  const [selectedEmpresaId, setSelectedEmpresaId] = useState<number>(storedSucursalContext?.empresaId ?? activeEmpresaId)

  const DataRequest: any = UseFidelizacionHook(GetLocalida, selectedEmpresaId)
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
   * Resuelve el ID de localidad aunque el backend entregue ID o nombre en distintas claves.
   *
   * @param mesa Mesa recibida desde el backend, usada para comparar localidad/zona.
   * @returns ID de la localidad encontrada o cadena vacía cuando no hay opciones disponibles.
   */
  const resolveLocalidadId = useCallback((mesa?: RestauranteType) => {
    if (!Localidad.localidad || Localidad.localidad.length === 0) return ''

    const availableIds = new Set(Localidad.localidad.map(loc => Number(loc.ID)))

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
      const match = Localidad.localidad.find(loc => normalizeText(loc.Nombre) === normalizedCandidate)

      if (match) return Number(match.ID)
    }

    return Localidad.localidad[0].ID
  }, [Localidad.localidad])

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
   * Persiste el contexto de sucursal activa para mantener consistencia entre pantallas de reservaciones.
   */
  useEffect(() => {
    if (Number.isFinite(activeEmpresaId) && activeEmpresaId > 0) {
      writeReservacionesSucursalContext({
        empresaId: activeEmpresaId,
        rnc: storedSucursalContext?.rnc ?? InfoUser?.rnc,
        nombre: storedSucursalContext?.nombre ?? InfoUser?.empresaName ?? InfoUser?.empresa ?? InfoUser?.nombreEmpresa
      })
    }
  }, [InfoUser?.empresa, InfoUser?.empresaName, InfoUser?.nombreEmpresa, InfoUser?.rnc, activeEmpresaId, storedSucursalContext?.nombre, storedSucursalContext?.rnc])

  /**
   * Carga las sucursales activas y evita actualizar estado cuando el componente ya fue desmontado.
   */
  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ rnc: InfoUser?.rnc, status: 'ACT' })

        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions(response, { empresaId: activeEmpresaId, rnc: InfoUser?.rnc, nombre: InfoUser?.empresaName }))
      } catch {
        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions([], { empresaId: activeEmpresaId, rnc: InfoUser?.rnc, nombre: InfoUser?.empresaName }))
      }
    }

    void loadSucursales()

    return () => { isMounted = false }
  }, [InfoUser?.rnc, InfoUser?.empresaName, activeEmpresaId])

  /**
   * Guarda en contexto la sucursal seleccionada por el usuario.
   */
  useEffect(() => {
    const selected = sucursales.find(s => s.empresaId === selectedEmpresaId)

    if (selected) writeReservacionesSucursalContext(selected)
  }, [selectedEmpresaId, sucursales])

  /**
   * Asigna la localidad correcta al formulario cuando el drawer abre y ya existen localidades cargadas.
   */
  useEffect(() => {
    if (open && Localidad.localidad && Localidad.localidad.length > 0) {
      setFormData(prev => ({
        ...prev,
        Localidad: resolveLocalidadId(data)
      }))
    }
  }, [open, Localidad.localidad, data, resolveLocalidadId])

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

        const empresaId = selectedEmpresaId
        const datosDisponibilidad = await GetDisponibilidad(empresaId)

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
          const mesaDisponible: IGetMesaDisponible = await GetMesaDisponible(selectedEmpresaId, mesaId)

          if (mesaDisponible?.horarioDisponible?.length > 0) {
            setHorariosStatus(mesaDisponible.horarioDisponible)
            const horariosFormateados = mesaDisponible.horarioDisponible.map(h => h.Hora.substring(0, 5))

            setHorariosDisponibles(horariosFormateados)

            const resolvedDuration = resolveTiempoPromedio(data, horariosFormateados)

            setSelectedOption(resolvedDuration.option)
            setTiempoPromedio(resolvedDuration.value)

            const horariosNoDisponibles = horariosFormateados.filter(h =>
              mesaDisponible.horarioDisponible.find(hs => hs.Hora.substring(0, 5) === h)?.StatusMesa === 'ND'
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
  }, [open, data, selectedEmpresaId, resolveTiempoPromedio])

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

      const result = await GetAllDisponibilidadIntervalo({
        IntervaloMinutos: valorConvertido,
        HoraInicio: horasDisponiblesHoy.inicio,
        HoraFin: horasDisponiblesHoy.fin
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
      empresaid: selectedEmpresaId,
      empresaId: selectedEmpresaId,
      Nombre: formData.Nombre,
      Descripcion: formData.Descripcion,
      imgUrl: formData.Img_url,
      Cantidad: formData.Cantidad,
      CantidadPersona: formData.CantidadPersonas,
      Localidad: formData.Localidad || Localidad.localidad?.[0].ID,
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

        if (!isNewTimeCalculated) {
          // Actualizar horarios existentes
          for (const horario of horariosStatus) {
            const horaFormateada = horario.Hora.substring(0, 5)
            const nuevoStatus = tempSelectedHorario.includes(horaFormateada) ? 'ND' : 'D'

            if (horario.StatusMesa !== nuevoStatus) {
              await UpdateDisponibilidadDeHorario({
                  Id: horario.Id,
                  horaStatus: nuevoStatus,
                  empresaId: selectedEmpresaId
                })
            }
          }
        } else {
          // Eliminar horarios anteriores
          const deleteSuccess = await DeleteReseatearHora({
            empresaid: selectedEmpresaId,
            mesasId: data.id,
            usuarioid: InfoUser.usuarioid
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
              empresaId: selectedEmpresaId,
              disponibilidadIntervalo: disponibilidadD,
              status: 'D'
            })

          }
        }
      } else {
        await CreateReservaciones_Disponibles(mesaParams)
        const ultimaMesa = await GetUltimaMesa(selectedEmpresaId)
        const mesaId = ultimaMesa.MesaID
        const hoy = new Date()

        // Usar la misma lógica que funciona en edición
        // Crear todos los horarios como disponibles primero
        const disponibilidadD = horariosDisponibles.map(horario => {
          return `${hoy.toISOString().split('T')[0]}T${horario}:00.000Z`
        })

        await PostCreateHorarioDisponibilidad({
          mesaId: mesaId,
          empresaId: selectedEmpresaId,
          disponibilidadIntervalo: disponibilidadD,
          status: 'D'
        })

        // Luego actualizar los horarios seleccionados como no disponibles
        // Primero necesitamos obtener los horarios creados para tener sus IDs
        if (tempSelectedHorario.length > 0) {
          const mesaDisponible = await GetMesaDisponible(selectedEmpresaId, mesaId)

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
                      empresaId: selectedEmpresaId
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
   * Cierra el diálogo y restablece el estado local del formulario.
   */
  const handleClose = () => {
    setOpen(false)
    setFormData(initialData)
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

  // Renderizado
  return (
    <>
      <Drawer
        open={open}
        anchor='right'
        variant='temporary'
        onClose={handleClose}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
      >
        <div className='flex items-center justify-between plb-5 pli-6'>
          <Typography variant='h5'>{title || 'Crear Mesa'}</Typography>
          <IconButton onClick={handleClose}>
            <i className='tabler-x text-textPrimary' />
          </IconButton>
        </div>
        <Divider />
        <div className={data == undefined ? 'step-11' : 'step-15'}>
          <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>Sucursal</Typography>
              <CustomTextField
                select
                value={selectedEmpresaId}
                onChange={e => setSelectedEmpresaId(Number(e.target.value))}
                sx={{ minWidth: 200 }}
                disabled={sucursales.length === 0}
              >
                {sucursales.length === 0 ? (
                  <MenuItem value={0}>No hay sucursales</MenuItem>
                ) : (
                  sucursales.map(s => (
                    <MenuItem key={s.empresaId} value={s.empresaId}>{s.nombre || `Sucursal ${s.empresaId}`}</MenuItem>
                  ))
                )}
              </CustomTextField>
            </div>

            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.localizacion}
              variant='outlined'
              select
              value={formData.Localidad}
              onChange={e => setFormData({ ...formData, Localidad: Number(e.target.value) })}
            >
              {Localidad.localidad?.map(x => (
                <MenuItem key={x.ID} value={x.ID}>{x.Nombre}</MenuItem>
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
              label={'Capacidad de personas'}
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
                <MenuItem value="hora">Hora</MenuItem>
                <MenuItem value="minuto">Minuto</MenuItem>
              </Select>
              <CustomTextField
                fullWidth
                label={'Tiempo Promedio'}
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
              {isLoading ? <CircularProgress size={24} /> : 'Calcular Tiempo'}
            </Button>

            {tiempoConvertido !== null && (
              <Typography variant='body1' color='primary' sx={{ mt: 2 }}>
                Tiempo Convertido: {tiempoConvertido} minutos
              </Typography>
            )}

            {horariosDisponibles.length > 0 && (
              <Box>
                <Typography variant='subtitle1' sx={{ mb: 1 }}>
                  {data?.id ? 'Horarios Existentes' : 'Horarios Disponibles'}
                </Typography>
                <Typography variant='body2' sx={{ mb: 2, color: 'text.secondary' }}>
                  {data?.id && !isNewTimeCalculated
                    ? 'Haga clic en los horarios para marcarlos como no disponibles (rojo)'
                    : 'Haga clic en los horarios para marcarlos como no disponibles (rojo). Los horarios sin seleccionar estarán disponibles.'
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
