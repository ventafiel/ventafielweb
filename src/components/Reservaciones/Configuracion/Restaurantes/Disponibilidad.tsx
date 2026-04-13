'use client'
import { useEffect, useState } from 'react'
import Typography from '@mui/material/Typography'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CustomTextField from '@core/components/mui/TextField'
import { Alert, Button, Card, CardContent, CardHeader, Checkbox, Grid, Snackbar } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@/configs/i18n'
import type { Disponibilidad, Horarios } from '@/types/apps/Reservaciones/OperadoresTypes'
import moment from 'moment'
import { CreateDisponibilidad, UpdateDisponibilidad } from '@/libs/ReservacionesApi/Empresa_Servicio'
import Swal from 'sweetalert2'

type OperariosData = {
  Horarios: Horarios
  disponibilidad: Disponibilidad
  onSaved?: () => Promise<void> | void
}

interface FormatTimeToDateTime {
  (timeString: string): string;
}

const DisponibilidadComponent = ({ Horarios, disponibilidad, onSaved }: OperariosData) => {
  const UserInfo = JSON.parse(localStorage.getItem('Values')!)
  const [DataHorario, SetDataHorario] = useState<Horarios>({} as Horarios)
  const [DataDisponibilidad, SetDataDisponibilidad] = useState<Disponibilidad>({} as Disponibilidad)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const params = useParams()
  const { lang: locale } = useParams()
  const [time] = useState<Date | null | undefined>(new Date())

  useEffect(() => {
    const initialData2: Horarios = {
      HoraInicio_Lunes: disponibilidad?.Lunes ? moment(Horarios?.HoraInicio_Lunes || new Date()).format('h:mm a') : '00:00 am',
      HoraFin_Lunes: disponibilidad?.Lunes ? moment(Horarios?.HoraFin_Lunes || new Date()).format('h:mm a') : '00:00 am',
      HoraInicio_Martes: disponibilidad?.Martes ? moment(Horarios?.HoraInicio_Martes || new Date()).format('h:mm a') : '00:00 am',
      HoraFin_Martes: disponibilidad?.Martes ? moment(Horarios?.HoraFin_Martes || new Date()).format('h:mm a') : '00:00 am',
      HoraInicio_Miercoles: disponibilidad?.Miercoles ? moment(Horarios?.HoraInicio_Miercoles || new Date()).format('h:mm a') : '00:00 am',
      HoraFin_Miercoles: disponibilidad?.Miercoles ? moment(Horarios?.HoraFin_Miercoles || new Date()).format('h:mm a') : '00:00 am',
      HoraInicio_Jueves: disponibilidad?.Jueves ? moment(Horarios?.HoraInicio_Jueves || new Date()).format('h:mm a') : '00:00 am',
      HoraFin_Jueves: disponibilidad?.Jueves ? moment(Horarios?.HoraFin_Jueves || new Date()).format('h:mm a') : '00:00 am',
      HoraInicio_Viernes: disponibilidad?.Viernes ? moment(Horarios?.HoraInicio_Viernes || new Date()).format('h:mm a') : '00:00 am',
      HoraFin_Viernes: disponibilidad?.Viernes ? moment(Horarios?.HoraFin_Viernes || new Date()).format('h:mm a') : '00:00 am',
      HoraInicio_Sabado: disponibilidad?.Sabado ? moment(Horarios?.HoraInicio_Sabado || new Date()).format('h:mm a') : '00:00 am',
      HoraFin_Sabado: disponibilidad?.Sabado ? moment(Horarios?.HoraFin_Sabado || new Date()).format('h:mm a') : '00:00 am',
      HoraInicio_Domingo: disponibilidad?.Domingo ? moment(Horarios?.HoraInicio_Domingo || new Date()).format('h:mm a') : '00:00 am',
      HoraFin_Domingo: disponibilidad?.Domingo ? moment(Horarios?.HoraFin_Domingo || new Date()).format('h:mm a') : '00:00 am',
    }

    const initialData3: Disponibilidad = {
      Lunes: disponibilidad?.Lunes || false,
      Martes: disponibilidad?.Martes || false,
      Miercoles: disponibilidad?.Miercoles || false,
      Jueves: disponibilidad?.Jueves || false,
      Viernes: disponibilidad?.Viernes || false,
      Sabado: disponibilidad?.Sabado || false,
      Domingo: disponibilidad?.Domingo || false,
    }

    SetDataHorario(initialData2)
    SetDataDisponibilidad(initialData3)
  }, [disponibilidad, Horarios])

  const HandlerOperador = async () => {
    const today = new Date().toISOString().split('T')[0]



    const formatTimeToDateTime: FormatTimeToDateTime = (timeString) => {
      if (!timeString || timeString === '00:00 am') return `${today} 00:00:00`
      const date: string = moment().format('YYYY-MM-DD'); // Usa la fecha actual
      const time: string = moment(timeString, 'h:mm a').format('HH:mm:ss'); // Convierte la hora al formato 24h

      return `${date} ${time}`; // Combina fecha y hora
    };

    const validateEnabledDay = (enabled: boolean, value: string | undefined, label: string) => {
      if (enabled && (!value || value === '00:00 am')) {
        throw new Error(`Debes seleccionar una hora válida para ${label}`)
      }
    }

    try {
      validateEnabledDay(DataDisponibilidad.Lunes, DataHorario.HoraInicio_Lunes, 'lunes (inicio)')
      validateEnabledDay(DataDisponibilidad.Lunes, DataHorario.HoraFin_Lunes, 'lunes (fin)')
      validateEnabledDay(DataDisponibilidad.Martes, DataHorario.HoraInicio_Martes, 'martes (inicio)')
      validateEnabledDay(DataDisponibilidad.Martes, DataHorario.HoraFin_Martes, 'martes (fin)')
      validateEnabledDay(DataDisponibilidad.Miercoles, DataHorario.HoraInicio_Miercoles, 'miércoles (inicio)')
      validateEnabledDay(DataDisponibilidad.Miercoles, DataHorario.HoraFin_Miercoles, 'miércoles (fin)')
      validateEnabledDay(DataDisponibilidad.Jueves, DataHorario.HoraInicio_Jueves, 'jueves (inicio)')
      validateEnabledDay(DataDisponibilidad.Jueves, DataHorario.HoraFin_Jueves, 'jueves (fin)')
      validateEnabledDay(DataDisponibilidad.Viernes, DataHorario.HoraInicio_Viernes, 'viernes (inicio)')
      validateEnabledDay(DataDisponibilidad.Viernes, DataHorario.HoraFin_Viernes, 'viernes (fin)')
      validateEnabledDay(DataDisponibilidad.Sabado, DataHorario.HoraInicio_Sabado, 'sábado (inicio)')
      validateEnabledDay(DataDisponibilidad.Sabado, DataHorario.HoraFin_Sabado, 'sábado (fin)')
      validateEnabledDay(DataDisponibilidad.Domingo, DataHorario.HoraInicio_Domingo, 'domingo (inicio)')
      validateEnabledDay(DataDisponibilidad.Domingo, DataHorario.HoraFin_Domingo, 'domingo (fin)')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Debes completar las horas antes de guardar')

      return
    }

    const formattedHorarios = {
      HoraInicio_Lunes: DataDisponibilidad.Lunes ? formatTimeToDateTime(DataHorario.HoraInicio_Lunes) : `${today} 00:00:00`,
      HoraFin_Lunes: DataDisponibilidad.Lunes ? formatTimeToDateTime(DataHorario.HoraFin_Lunes) : `${today} 00:00:00`,
      HoraInicio_Martes: DataDisponibilidad.Martes ? formatTimeToDateTime(DataHorario.HoraInicio_Martes) : `${today} 00:00:00`,
      HoraFin_Martes: DataDisponibilidad.Martes ? formatTimeToDateTime(DataHorario.HoraFin_Martes) : `${today} 00:00:00`,
      HoraInicio_Miercoles: DataDisponibilidad.Miercoles ? formatTimeToDateTime(DataHorario.HoraInicio_Miercoles) : `${today} 00:00:00`,
      HoraFin_Miercoles: DataDisponibilidad.Miercoles ? formatTimeToDateTime(DataHorario.HoraFin_Miercoles) : `${today} 00:00:00`,
      HoraInicio_Jueves: DataDisponibilidad.Jueves ? formatTimeToDateTime(DataHorario.HoraInicio_Jueves) : `${today} 00:00:00`,
      HoraFin_Jueves: DataDisponibilidad.Jueves ? formatTimeToDateTime(DataHorario.HoraFin_Jueves) : `${today} 00:00:00`,
      HoraInicio_Viernes: DataDisponibilidad.Viernes ? formatTimeToDateTime(DataHorario.HoraInicio_Viernes) : `${today} 00:00:00`,
      HoraFin_Viernes: DataDisponibilidad.Viernes ? formatTimeToDateTime(DataHorario.HoraFin_Viernes) : `${today} 00:00:00`,
      HoraInicio_Sabado: DataDisponibilidad.Sabado ? formatTimeToDateTime(DataHorario.HoraInicio_Sabado) : `${today} 00:00:00`,
      HoraFin_Sabado: DataDisponibilidad.Sabado ? formatTimeToDateTime(DataHorario.HoraFin_Sabado) : `${today} 00:00:00`,
      HoraInicio_Domingo: DataDisponibilidad.Domingo ? formatTimeToDateTime(DataHorario.HoraInicio_Domingo) : `${today} 00:00:00`,
      HoraFin_Domingo: DataDisponibilidad.Domingo ? formatTimeToDateTime(DataHorario.HoraFin_Domingo) : `${today} 00:00:00`,
    }

    try {
      if (disponibilidad) {
        await UpdateDisponibilidad(UserInfo.empresaId, formattedHorarios, DataDisponibilidad, UserInfo.usuarioid)
      } else {
        await CreateDisponibilidad(UserInfo.empresaId, formattedHorarios, DataDisponibilidad)
      }

      setErrorMessage(null)
      await Swal.fire({
        text: disponibilidad ? 'Editado exitosamente' : 'Guardado exitosamente',
        icon: 'success'
      })
      await onSaved?.()
    } catch (error) {
      console.error('Error al guardar la disponibilidad:', error)
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo guardar la disponibilidad')
    }
  }

  return (
    <>
      <Card>
        <CardHeader title={''} />
        <CardContent>
          <Grid container justifyContent={'center'} spacing={{ xs: 3, sm: 8 }} className='step-21'>
            <Grid
              container
              item
              xs={10.5}
              borderBottom={'1px'}
              style={{ borderBottomStyle: 'inset', borderBlockColor: 'opacity:0.22 #2F2B3D1F' }}
            >
              <Typography variant={'h3'}>Disponibilidad de la Empresa</Typography>
            </Grid>

            <Grid item xs={12} container justifyContent={'center'} marginLeft={7}>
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
                  placeholderText='Desde'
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
                  dateFormat='h:mm aa'
                  value={DataDisponibilidad.Lunes ? DataHorario.HoraFin_Lunes : '00:00 am'}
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
                  id='time-only-picker-desde-martes'
                  value={DataDisponibilidad.Martes ? DataHorario.HoraInicio_Martes : '00:00 am'}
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
                  id='time-only-picker-hasta-martes'
                  value={DataDisponibilidad.Martes ? DataHorario.HoraFin_Martes : '00:00 am'}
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
                  showTimeSelect
                  className='is-[100px]'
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
                  Cancelar
                </Button>
                <Button variant='contained' color='primary' onClick={() => HandlerOperador()}>
                  Guardar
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
