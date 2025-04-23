'use client'
import { useEffect, useState } from 'react'

import Typography from '@mui/material/Typography'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

//import DialogContentText from '@mui/material/DialogContentText'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { Button, Card, CardContent, CardHeader, Checkbox, Grid } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@/configs/i18n'
import type { Disponibilidad, Horarios } from '@/types/apps/Reservaciones/OperadoresTypes'
import moment from 'moment'
import { CreateDisponibilidad, UpdateDisponibilidad } from '@/libs/ReservacionesApi/Empresa_Servicio'

type OperariosData = {
  Horarios: Horarios
  disponibilidad: Disponibilidad
}

const DisponibilidadComponent = ({ Horarios, disponibilidad }: OperariosData) => {
  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  const [DataHorario, SetDataHorario] = useState<Horarios>([] as any)
  const [DataDisponibilidad, SetDataDisponibilidad] = useState<Disponibilidad>([] as any)

  useEffect(() => {
    const initialData2: Horarios = {
      HoraInicio_Lunes: moment(Horarios?.HoraInicio_Lunes || new Date()).format('h:mm a'),
      HoraFin_Lunes: moment(Horarios?.HoraFin_Lunes || new Date()).format('h:mm a'),
      HoraInicio_Martes: moment(Horarios?.HoraInicio_Martes || new Date()).format('h:mm a'),
      HoraFin_Martes: moment(Horarios?.HoraFin_Martes || new Date()).format('h:mm a'),
      HoraInicio_Miercoles: moment(Horarios?.HoraInicio_Miercoles || new Date()).format('h:mm a'),
      HoraFin_Miercoles: moment(Horarios?.HoraFin_Miercoles || new Date()).format('h:mm a'),
      HoraInicio_Jueves: moment(Horarios?.HoraInicio_Jueves || new Date()).format('h:mm a'),
      HoraFin_Jueves: moment(Horarios?.HoraFin_Jueves || new Date()).format('h:mm a'),
      HoraInicio_Viernes: moment(Horarios?.HoraInicio_Viernes || new Date()).format('h:mm a'),
      HoraFin_Viernes: moment(Horarios?.HoraFin_Viernes || new Date()).format('h:mm a'),
      HoraInicio_Sabado: moment(Horarios?.HoraInicio_Sabado || new Date()).format('h:mm a'),
      HoraFin_Sabado: moment(Horarios?.HoraFin_Sabado || new Date()).format('h:mm a'),
      HoraInicio_Domingo: moment(Horarios?.HoraInicio_Domingo || new Date()).format('h:mm a'),
      HoraFin_Domingo: moment(Horarios?.HoraFin_Domingo || new Date()).format('h:mm a')
    }

    const initialData3: Disponibilidad = {
      Lunes: disponibilidad?.Lunes || false,
      Martes: disponibilidad?.Martes,
      Miercoles: disponibilidad?.Miercoles,
      Jueves: disponibilidad?.Jueves,
      Viernes: disponibilidad?.Viernes,
      Sabado: disponibilidad?.Sabado,
      Domingo: disponibilidad?.Domingo
    }

    // Set Data

    SetDataHorario(initialData2)
    SetDataDisponibilidad(initialData3)
  }, [disponibilidad])

  const params = useParams()
  const { lang: locale } = useParams()

  const [time] = useState<Date | null | undefined>(new Date())

  const HandlerOperador = async () => {
    if (disponibilidad) {
      await UpdateDisponibilidad(UserInfo.empresaId, DataHorario, DataDisponibilidad)
    } else {
      await CreateDisponibilidad(UserInfo.empresaId, DataHorario, DataDisponibilidad)
    }

    location.reload()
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
                />
              </Grid>
              <Grid xs={1.6}>
              <Checkbox
                  checked={DataDisponibilidad.Sabado ?? false}
                  onChange={(e, value) => {
                    SetDataDisponibilidad({ ...DataDisponibilidad, Sabado: value });}}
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
                  onChange={(date: Date) => SetDataHorario({ ...DataHorario, HoraInicio_Domingo: moment(date).format('h:mm a') })}
                  customInput={
                    <CustomTextField
                      label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                      fullWidth
                    />
                  }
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
    </>
  )
}

export default DisponibilidadComponent
