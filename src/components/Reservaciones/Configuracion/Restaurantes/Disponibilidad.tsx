'use client'

import { useEffect, useState } from 'react'

import Typography from '@mui/material/Typography'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CustomTextField from '@core/components/mui/TextField'
import { Alert, Button, Card, CardContent, CardHeader, Checkbox, Grid, MenuItem, Snackbar } from '@mui/material'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { normalizeReservacionesSucursalOptions } from '../Localidades/sucursalContext'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@/configs/i18n'
import type { Disponibilidad, Horarios } from '@/types/apps/Reservaciones/OperadoresTypes'
import moment from 'moment'
import { CreateDisponibilidad, GetDisponibilidad, UpdateDisponibilidad } from '@/libs/ReservacionesApi/Empresa_Servicio'
import Swal from 'sweetalert2'

/**
 * Propiedades requeridas por el componente de disponibilidad de empresa.
 *
 * @property Horarios - Horarios actuales configurados para cada día de la semana.
 * @property disponibilidad - Estado de disponibilidad actual por día.
 * @property onSaved - Callback opcional que se ejecuta luego de guardar correctamente la disponibilidad.
 */
type OperariosData = {
  Horarios: Horarios
  disponibilidad: Disponibilidad
  onSaved?: () => Promise<void> | void
}

/**
 * Define la firma para convertir una hora en formato visual a una fecha y hora válida para la API.
 *
 * @param timeString - Hora seleccionada en formato `h:mm a`.
 * @returns Fecha y hora formateada como cadena compatible con el backend.
 */
interface FormatTimeToDateTime {
  (timeString: string): string
}

/**
 * Estado inicial utilizado cuando una sucursal no posee disponibilidad configurada.
 */
const defaultDisponibilidad: Disponibilidad = {
  Lunes: false,
  Martes: false,
  Miercoles: false,
  Jueves: false,
  Viernes: false,
  Sabado: false,
  Domingo: false
}

/**
 * Obtiene el valor de una propiedad considerando nombres en PascalCase y camelCase.
 *
 * @param obj - Objeto desde el cual se obtendrá el valor.
 * @param key - Nombre de la propiedad esperada en PascalCase.
 * @returns Valor encontrado en PascalCase, camelCase o `undefined` si no existe.
 */
const getValue = (obj: any, key: string) => {
  const camelKey = key.charAt(0).toLowerCase() + key.slice(1)

  return obj?.[key] ?? obj?.[camelKey]
}

/**
 * Normaliza la disponibilidad recibida desde props o desde la API.
 *
 * @param disp - Objeto con disponibilidad por día en PascalCase o camelCase.
 * @returns Objeto `Disponibilidad` con valores booleanos para cada día de la semana.
 */
const buildDisponibilidadState = (disp?: any): Disponibilidad => ({
  Lunes: Boolean(disp?.Lunes ?? disp?.lunes),
  Martes: Boolean(disp?.Martes ?? disp?.martes),
  Miercoles: Boolean(disp?.Miercoles ?? disp?.miercoles),
  Jueves: Boolean(disp?.Jueves ?? disp?.jueves),
  Viernes: Boolean(disp?.Viernes ?? disp?.viernes),
  Sabado: Boolean(disp?.Sabado ?? disp?.sabado),
  Domingo: Boolean(disp?.Domingo ?? disp?.domingo)
})

/**
 * Construye el estado de horarios a partir de los datos recibidos y la disponibilidad activa.
 *
 * @param horarios - Objeto con horas de inicio y fin por día.
 * @param disponibilidad - Disponibilidad activa utilizada para decidir si mostrar la hora o el valor por defecto.
 * @returns Objeto `Horarios` con las horas formateadas para mostrar en los selectores.
 */
const buildHorarioState = (horarios?: any, disponibilidad?: Partial<Disponibilidad>): Horarios =>
  ({
    HoraInicio_Lunes: disponibilidad?.Lunes
      ? moment(getValue(horarios, 'HoraInicio_Lunes') || new Date()).format('h:mm a')
      : '00:00 am',
    HoraFin_Lunes: disponibilidad?.Lunes
      ? moment(getValue(horarios, 'HoraFin_Lunes') || new Date()).format('h:mm a')
      : '00:00 am',

    HoraInicio_Martes: disponibilidad?.Martes
      ? moment(getValue(horarios, 'HoraInicio_Martes') || new Date()).format('h:mm a')
      : '00:00 am',
    HoraFin_Martes: disponibilidad?.Martes
      ? moment(getValue(horarios, 'HoraFin_Martes') || new Date()).format('h:mm a')
      : '00:00 am',

    HoraInicio_Miercoles: disponibilidad?.Miercoles
      ? moment(getValue(horarios, 'HoraInicio_Miercoles') || new Date()).format('h:mm a')
      : '00:00 am',
    HoraFin_Miercoles: disponibilidad?.Miercoles
      ? moment(getValue(horarios, 'HoraFin_Miercoles') || new Date()).format('h:mm a')
      : '00:00 am',

    HoraInicio_Jueves: disponibilidad?.Jueves
      ? moment(getValue(horarios, 'HoraInicio_Jueves') || new Date()).format('h:mm a')
      : '00:00 am',
    HoraFin_Jueves: disponibilidad?.Jueves
      ? moment(getValue(horarios, 'HoraFin_Jueves') || new Date()).format('h:mm a')
      : '00:00 am',

    HoraInicio_Viernes: disponibilidad?.Viernes
      ? moment(getValue(horarios, 'HoraInicio_Viernes') || new Date()).format('h:mm a')
      : '00:00 am',
    HoraFin_Viernes: disponibilidad?.Viernes
      ? moment(getValue(horarios, 'HoraFin_Viernes') || new Date()).format('h:mm a')
      : '00:00 am',

    HoraInicio_Sabado: disponibilidad?.Sabado
      ? moment(getValue(horarios, 'HoraInicio_Sabado') || new Date()).format('h:mm a')
      : '00:00 am',
    HoraFin_Sabado: disponibilidad?.Sabado
      ? moment(getValue(horarios, 'HoraFin_Sabado') || new Date()).format('h:mm a')
      : '00:00 am',

    HoraInicio_Domingo: disponibilidad?.Domingo
      ? moment(getValue(horarios, 'HoraInicio_Domingo') || new Date()).format('h:mm a')
      : '00:00 am',
    HoraFin_Domingo: disponibilidad?.Domingo
      ? moment(getValue(horarios, 'HoraFin_Domingo') || new Date()).format('h:mm a')
      : '00:00 am'
  }) as Horarios

/**
 * Componente encargado de mostrar, cargar y guardar la disponibilidad semanal de una empresa o sucursal.
 *
 * @param Horarios - Horarios iniciales configurados para la empresa.
 * @param disponibilidad - Disponibilidad inicial por día de la semana.
 * @param onSaved - Función opcional para refrescar datos luego de guardar.
 * @returns Vista de configuración de disponibilidad semanal.
 */
const DisponibilidadComponent = ({ Horarios, disponibilidad, onSaved }: OperariosData) => {
  const UserInfo = JSON.parse(localStorage.getItem('Values') ?? '{}')

  const [sucursales, setSucursales] = useState<any[]>([])
  const [selectedEmpresaId, setSelectedEmpresaId] = useState<number>(Number(UserInfo.empresaId))
  const [DataHorario, SetDataHorario] = useState<Horarios>(buildHorarioState(Horarios, disponibilidad))

  const [DataDisponibilidad, SetDataDisponibilidad] = useState<Disponibilidad>(
    buildDisponibilidadState(disponibilidad)
  )

  const [hasDisponibilidadRecord, setHasDisponibilidadRecord] = useState<boolean>(false)
  const [isLoadingDisponibilidad, setIsLoadingDisponibilidad] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones
  const { lang: locale } = useParams()
  const [time] = useState<Date | null | undefined>(new Date())

  useEffect(() => {
    let isMounted = true

    /**
     * Carga las sucursales disponibles para la empresa actual y normaliza las opciones del selector.
     */
    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({
          rnc: UserInfo.rnc,
          status: 'ACT'
        })

        if (!isMounted) return

        setSucursales(
          normalizeReservacionesSucursalOptions(response, {
            empresaId: Number(UserInfo.empresaId),
            rnc: UserInfo.rnc,
            nombre: UserInfo.empresaName ?? UserInfo.empresa ?? UserInfo.nombreEmpresa ?? 'Sucursal principal'
          })
        )
      } catch {
        if (!isMounted) return

        setSucursales(
          normalizeReservacionesSucursalOptions([], {
            empresaId: Number(UserInfo.empresaId),
            rnc: UserInfo.rnc,
            nombre: UserInfo.empresaName ?? UserInfo.empresa ?? UserInfo.nombreEmpresa ?? 'Sucursal principal'
          })
        )
      }
    }

    void loadSucursales()

    return () => {
      isMounted = false
    }
  }, [UserInfo.rnc, UserInfo.empresaName, UserInfo.empresa, UserInfo.nombreEmpresa, UserInfo.empresaId])

  useEffect(() => {
    if (sucursales.length === 0) return

    const exists = sucursales.some(sucursal => Number(sucursal.empresaId) === Number(selectedEmpresaId))

    if (!exists) {
      setSelectedEmpresaId(Number(sucursales[0].empresaId))
    }
  }, [sucursales, selectedEmpresaId])

  useEffect(() => {
    let isMounted = true

    /**
     * Consulta la disponibilidad y los horarios de la sucursal seleccionada.
     * Siempre usa empresaId real del usuario y filtra por sucursalId cuando aplique.
     */
    const loadDisponibilidadSucursal = async () => {
      if (!selectedEmpresaId || Number.isNaN(Number(selectedEmpresaId))) return

      setIsLoadingDisponibilidad(true)

      try {
        const empresaRealId = Number(UserInfo.empresaId)
        const sucursalId = selectedEmpresaId !== empresaRealId ? Number(selectedEmpresaId) : undefined

        const response = await GetDisponibilidad({
          empresaId: empresaRealId,
          sucursalId: sucursalId
        })

        const result = response as any

        const horarioRaw =
          result?.horario ??
          result?.Horario ??
          result?.horarios ??
          result?.Horarios ??
          result?.data?.horario ??
          result?.data?.Horario ??
          []

        const disponibilidadRaw =
          result?.disponibilidad ??
          result?.Disponibilidad ??
          result?.data?.disponibilidad ??
          result?.data?.Disponibilidad ??
          []

        const horario = Array.isArray(horarioRaw) ? horarioRaw[0] : horarioRaw
        const disp = Array.isArray(disponibilidadRaw) ? disponibilidadRaw[0] : disponibilidadRaw

        if (!isMounted) return

        if (horario && disp) {
          const disponibilidadSucursal = buildDisponibilidadState(disp)

          SetDataDisponibilidad(disponibilidadSucursal)
          SetDataHorario(buildHorarioState(horario, disponibilidadSucursal))
          setHasDisponibilidadRecord(true)
        } else {
          SetDataDisponibilidad(defaultDisponibilidad)
          SetDataHorario(buildHorarioState({}, defaultDisponibilidad))
          setHasDisponibilidadRecord(false)
        }

        setErrorMessage(null)
      } catch (error) {
        console.error('Error cargando disponibilidad:', error)

        if (!isMounted) return

        SetDataDisponibilidad(defaultDisponibilidad)
        SetDataHorario(buildHorarioState({}, defaultDisponibilidad))
        setHasDisponibilidadRecord(false)
      } finally {
        if (isMounted) {
          setIsLoadingDisponibilidad(false)
        }
      }
    }

    void loadDisponibilidadSucursal()

    return () => {
      isMounted = false
    }
  }, [selectedEmpresaId])

  /**
   * Valida, formatea y guarda la disponibilidad semanal de la sucursal seleccionada.
   */
  const HandlerOperador = async () => {
    const today = new Date().toISOString().split('T')[0]

    /**
     * Convierte una hora seleccionada a una cadena con fecha y hora para enviar al backend.
     *
     * @param timeString - Hora seleccionada en formato `h:mm a`.
     * @returns Fecha y hora en formato `YYYY-MM-DD HH:mm:ss`.
     */
    const formatTimeToDateTime: FormatTimeToDateTime = timeString => {
      if (!timeString || timeString === '00:00 am') return `${today} 00:00:00`

      const date = moment().format('YYYY-MM-DD')
      const time = moment(timeString, 'h:mm a').format('HH:mm:ss')

      return `${date} ${time}`
    }

    /**
     * Valida que un día habilitado tenga una hora válida seleccionada.
     *
     * @param enabled - Indica si el día está activo.
     * @param value - Hora seleccionada para validar.
     * @param label - Nombre descriptivo del campo utilizado en el mensaje de error.
     */
    const validateEnabledDay = (enabled: boolean, value: string | undefined, label: string) => {
      if (enabled && (!value || value === '00:00 am')) {
        throw new Error(`${t?.ConfiguracionDisponibilidad?.debesSeleccionarHoraValida ?? 'Debes seleccionar una hora válida para'} ${label}`)
      }
    }

    try {
      validateEnabledDay(DataDisponibilidad.Lunes, DataHorario.HoraInicio_Lunes, 'lunes inicio')
      validateEnabledDay(DataDisponibilidad.Lunes, DataHorario.HoraFin_Lunes, 'lunes fin')
      validateEnabledDay(DataDisponibilidad.Martes, DataHorario.HoraInicio_Martes, 'martes inicio')
      validateEnabledDay(DataDisponibilidad.Martes, DataHorario.HoraFin_Martes, 'martes fin')
      validateEnabledDay(DataDisponibilidad.Miercoles, DataHorario.HoraInicio_Miercoles, 'miércoles inicio')
      validateEnabledDay(DataDisponibilidad.Miercoles, DataHorario.HoraFin_Miercoles, 'miércoles fin')
      validateEnabledDay(DataDisponibilidad.Jueves, DataHorario.HoraInicio_Jueves, 'jueves inicio')
      validateEnabledDay(DataDisponibilidad.Jueves, DataHorario.HoraFin_Jueves, 'jueves fin')
      validateEnabledDay(DataDisponibilidad.Viernes, DataHorario.HoraInicio_Viernes, 'viernes inicio')
      validateEnabledDay(DataDisponibilidad.Viernes, DataHorario.HoraFin_Viernes, 'viernes fin')
      validateEnabledDay(DataDisponibilidad.Sabado, DataHorario.HoraInicio_Sabado, 'sábado inicio')
      validateEnabledDay(DataDisponibilidad.Sabado, DataHorario.HoraFin_Sabado, 'sábado fin')
      validateEnabledDay(DataDisponibilidad.Domingo, DataHorario.HoraInicio_Domingo, 'domingo inicio')
      validateEnabledDay(DataDisponibilidad.Domingo, DataHorario.HoraFin_Domingo, 'domingo fin')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t?.ConfiguracionDisponibilidad?.debesCompletarHoras ?? 'Debes completar las horas antes de guardar')

      return
    }

    const formattedHorarios = {
      HoraInicio_Lunes: DataDisponibilidad.Lunes
        ? formatTimeToDateTime(DataHorario.HoraInicio_Lunes)
        : `${today} 00:00:00`,
      HoraFin_Lunes: DataDisponibilidad.Lunes ? formatTimeToDateTime(DataHorario.HoraFin_Lunes) : `${today} 00:00:00`,

      HoraInicio_Martes: DataDisponibilidad.Martes
        ? formatTimeToDateTime(DataHorario.HoraInicio_Martes)
        : `${today} 00:00:00`,
      HoraFin_Martes: DataDisponibilidad.Martes
        ? formatTimeToDateTime(DataHorario.HoraFin_Martes)
        : `${today} 00:00:00`,

      HoraInicio_Miercoles: DataDisponibilidad.Miercoles
        ? formatTimeToDateTime(DataHorario.HoraInicio_Miercoles)
        : `${today} 00:00:00`,
      HoraFin_Miercoles: DataDisponibilidad.Miercoles
        ? formatTimeToDateTime(DataHorario.HoraFin_Miercoles)
        : `${today} 00:00:00`,

      HoraInicio_Jueves: DataDisponibilidad.Jueves
        ? formatTimeToDateTime(DataHorario.HoraInicio_Jueves)
        : `${today} 00:00:00`,
      HoraFin_Jueves: DataDisponibilidad.Jueves
        ? formatTimeToDateTime(DataHorario.HoraFin_Jueves)
        : `${today} 00:00:00`,

      HoraInicio_Viernes: DataDisponibilidad.Viernes
        ? formatTimeToDateTime(DataHorario.HoraInicio_Viernes)
        : `${today} 00:00:00`,
      HoraFin_Viernes: DataDisponibilidad.Viernes
        ? formatTimeToDateTime(DataHorario.HoraFin_Viernes)
        : `${today} 00:00:00`,

      HoraInicio_Sabado: DataDisponibilidad.Sabado
        ? formatTimeToDateTime(DataHorario.HoraInicio_Sabado)
        : `${today} 00:00:00`,
      HoraFin_Sabado: DataDisponibilidad.Sabado
        ? formatTimeToDateTime(DataHorario.HoraFin_Sabado)
        : `${today} 00:00:00`,

      HoraInicio_Domingo: DataDisponibilidad.Domingo
        ? formatTimeToDateTime(DataHorario.HoraInicio_Domingo)
        : `${today} 00:00:00`,
      HoraFin_Domingo: DataDisponibilidad.Domingo
        ? formatTimeToDateTime(DataHorario.HoraFin_Domingo)
        : `${today} 00:00:00`
    }

    try {
      const empresaRealId = Number(UserInfo.empresaId)
      const sucursalId = selectedEmpresaId !== empresaRealId ? Number(selectedEmpresaId) : undefined

      if (hasDisponibilidadRecord) {
        await UpdateDisponibilidad(empresaRealId, formattedHorarios, DataDisponibilidad, UserInfo.usuarioid, sucursalId)
      } else {
        await CreateDisponibilidad(empresaRealId, formattedHorarios, DataDisponibilidad, sucursalId)
        setHasDisponibilidadRecord(true)
      }

      await Swal.fire({
        text: hasDisponibilidadRecord
          ? (t?.ConfiguracionDisponibilidad?.editadoExitosamente ?? 'Editado exitosamente')
          : (t?.ConfiguracionDisponibilidad?.guardadoExitosamente ?? 'Guardado exitosamente'),
        icon: 'success'
      })

      await onSaved?.()
    } catch (error) {
      console.error('Error al guardar disponibilidad:', error)
      setErrorMessage(t?.ConfiguracionDisponibilidad?.noSePudoGuardar ?? 'No se pudo guardar la disponibilidad')
    }
  }

  return (
    <>
      <Card>
        <CardHeader title='' />
        <CardContent>
          <div className='flex items-center justify-between mb-6'>
            <Typography variant='h3'>{t?.ConfiguracionDisponibilidad?.titulo ?? 'Disponibilidad de la Empresa'}</Typography>

            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>
                {t?.ConfiguracionLocalidades?.sucursal ?? 'Sucursal'}
              </Typography>

              <CustomTextField
                select
                value={selectedEmpresaId}
                onChange={e => setSelectedEmpresaId(Number(e.target.value))}
                sx={{ minWidth: 240 }}
                disabled={sucursales.length === 0 || isLoadingDisponibilidad}
              >
                {sucursales.length === 0 ? (
                  <MenuItem value={0}>{t?.ConfiguracionDisponibilidad?.noHaySucursales ?? 'No hay sucursales'}</MenuItem>
                ) : (
                  sucursales.map(sucursal => (
                    <MenuItem key={sucursal.empresaId} value={sucursal.empresaId}>
                      {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
                    </MenuItem>
                  ))
                )}
              </CustomTextField>
            </div>
          </div>

          <Grid container justifyContent='center' spacing={{ xs: 3, sm: 8 }} className='step-21'>
            <Grid
              container
              item
              xs={10.5}
              borderBottom='1px'
              style={{ borderBottomStyle: 'inset', borderBlockColor: 'opacity:0.22 #2F2B3D1F' }}
            />

            <Grid item xs={12} container justifyContent='center' marginLeft={7}>
              <Grid xs={1.6}>
                <Checkbox
                  checked={DataDisponibilidad.Lunes ?? false}
                  onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, Lunes: value })}
                />
                <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.lunes}</label>
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  value={DataDisponibilidad.Lunes ? DataHorario.HoraInicio_Lunes : '00:00 am'}
                  dateFormat='h:mm aa'
                  id='time-only-picker-desde-lunes'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraInicio_Lunes: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Lunes}
                />
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  value={DataDisponibilidad.Lunes ? DataHorario.HoraFin_Lunes : '00:00 am'}
                  dateFormat='h:mm aa'
                  id='time-only-picker-hasta-lunes'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraFin_Lunes: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Lunes}
                />
              </Grid>

              <Grid xs={1.6}>
                <Checkbox
                  checked={DataDisponibilidad.Martes ?? false}
                  onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, Martes: value })}
                />
                <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.martes}</label>
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Martes ? DataHorario.HoraInicio_Martes : '00:00 am'}
                  id='time-only-picker-desde-martes'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraInicio_Martes: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Martes}
                />
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Martes ? DataHorario.HoraFin_Martes : '00:00 am'}
                  id='time-only-picker-hasta-martes'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraFin_Martes: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Martes}
                />
              </Grid>

              <Grid xs={1.6}>
                <Checkbox
                  checked={DataDisponibilidad.Miercoles ?? false}
                  onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, Miercoles: value })}
                />
                <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.miercoles}</label>
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  value={DataDisponibilidad.Miercoles ? DataHorario.HoraInicio_Miercoles : '00:00 am'}
                  dateFormat='h:mm aa'
                  id='time-only-picker-desde-miercoles'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraInicio_Miercoles: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Miercoles}
                />
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  value={DataDisponibilidad.Miercoles ? DataHorario.HoraFin_Miercoles : '00:00 am'}
                  dateFormat='h:mm aa'
                  id='time-only-picker-hasta-miercoles'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraFin_Miercoles: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Miercoles}
                />
              </Grid>

              <Grid xs={1.6}>
                <Checkbox
                  checked={DataDisponibilidad.Jueves ?? false}
                  onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, Jueves: value })}
                />
                <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.jueves}</label>
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Jueves ? DataHorario.HoraInicio_Jueves : '00:00 am'}
                  id='time-only-picker-desde-jueves'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraInicio_Jueves: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Jueves}
                />
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Jueves ? DataHorario.HoraFin_Jueves : '00:00 am'}
                  id='time-only-picker-hasta-jueves'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraFin_Jueves: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Jueves}
                />
              </Grid>

              <Grid xs={1.6}>
                <Checkbox
                  checked={DataDisponibilidad.Viernes ?? false}
                  onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, Viernes: value })}
                />
                <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.viernes}</label>
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Viernes ? DataHorario.HoraInicio_Viernes : '00:00 am'}
                  id='time-only-picker-desde-viernes'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraInicio_Viernes: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Viernes}
                />
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Viernes ? DataHorario.HoraFin_Viernes : '00:00 am'}
                  id='time-only-picker-hasta-viernes'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraFin_Viernes: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Viernes}
                />
              </Grid>

              <Grid xs={1.6}>
                <Checkbox
                  checked={DataDisponibilidad.Sabado ?? false}
                  onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, Sabado: value })}
                />
                <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.sabado}</label>
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Sabado ? DataHorario.HoraInicio_Sabado : '00:00 am'}
                  id='time-only-picker-desde-sabado'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraInicio_Sabado: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Sabado}
                />
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Sabado ? DataHorario.HoraFin_Sabado : '00:00 am'}
                  id='time-only-picker-hasta-sabado'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraFin_Sabado: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Sabado}
                />
              </Grid>

              <Grid xs={1.6}>
                <Checkbox
                  checked={DataDisponibilidad.Domingo ?? false}
                  onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, Domingo: value })}
                />
                <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.domingo}</label>
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  value={DataDisponibilidad.Domingo ? DataHorario.HoraInicio_Domingo : '00:00 am'}
                  dateFormat='h:mm aa'
                  id='time-only-picker-desde-domingo'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraInicio_Domingo: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Domingo}
                />
                <br />
                <AppReactDatepicker
                  className='is-[100px]'
                  showTimeSelect
                  selected={time}
                  timeIntervals={15}
                  showTimeSelectOnly
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Domingo ? DataHorario.HoraFin_Domingo : '00:00 am'}
                  id='time-only-picker-hasta-domingo'
                  onChange={(date: Date) =>
                    SetDataHorario({ ...DataHorario, HoraFin_Domingo: moment(date).format('h:mm a') })
                  }
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                      fullWidth
                    />
                  }
                  disabled={!DataDisponibilidad.Domingo}
                />
              </Grid>
            </Grid>

            <Grid item xs={12} marginLeft={125}>
              <div className='flex items-center gap-4'>
                <Button
                  variant='tonal'
                  color='secondary'
                  type='reset'
                  href={getLocalizedUrl(`Reservaciones/Configuracion`, locale as Locale)}
                >
                  {t?.ConfiguracionOperadores?.botonCancelar ?? 'Cancelar'}
                </Button>

                <Button variant='contained' color='primary' onClick={HandlerOperador} disabled={isLoadingDisponibilidad}>
                  {t?.ConfiguracionOperadores?.botonGuardar ?? 'Guardar'}
                </Button>
              </div>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Snackbar
        open={!!errorMessage}
        autoHideDuration={6000}
        onClose={() => setErrorMessage(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => setErrorMessage(null)} severity='error' sx={{ width: '100%' }}>
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  )
}

export default DisponibilidadComponent
