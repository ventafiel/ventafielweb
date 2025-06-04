'use client'
import { useEffect, useState } from 'react'
import moment from 'moment'

// MUI Imports
import MenuItem from '@mui/material/MenuItem'

import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { toast } from 'react-toastify'
import { useDropzone } from 'react-dropzone'

//import DialogContentText from '@mui/material/DialogContentText'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  FormControl,
  Grid,
  OutlinedInput,
  Select,
  Switch,
  useTheme,
  ListItem
} from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams, useRouter } from 'next/navigation'
import { getLocalizedUrl } from '@/utils/i18n'

import type { Locale } from '@/configs/i18n'
import type { OperadoresType, Disponibilidad, Horarios, Servicios } from '@/types/apps/Reservaciones/OperadoresTypes'
import { CreateOperador, UpdateOperador } from '@/libs/ReservacionesApi/OperadoresRequest'
import type { ServiciosTypes } from '@/types/apps/Reservaciones/serviciosTypes'

import { GetDisponibilidad, GetServices } from '@/libs/ReservacionesApi/Empresa_Servicio'

type FileProp = {
  name: string
  type: string
  size: number
}

type OperariosData = {
  data?: OperadoresType
  Horarios: Horarios
  disponibilidad: Disponibilidad
  servicios?: Servicios[]
}

const OperadoresComponent = ({ data, Horarios, disponibilidad, servicios }: OperariosData) => {
  const UserInfo: any = JSON.parse(localStorage.getItem('Values')!)


  const [timeRangeByDay, setTimeRangeByDay] = useState<{[key: string]: { min: Date; max: Date }}>({})

  useEffect(() => {
  const fetchDisponibilidad = async () => {
    try {
      const disponibilidad = await GetDisponibilidad(UserInfo.empresaId)
      const horario = disponibilidad?.horario?.[0]

      if (!horario) return

      const dias = [
        'Lunes',
        'Martes',
        'Miercoles',
        'Jueves',
        'Viernes',
        'Sabado',
        'Domingo'
      ]

      const ranges: { [key: string]: { min: Date; max: Date } } = {}

      dias.forEach(dia => {
        const horaInicio = horario[`HoraInicio_${dia}`]
        const horaFin = horario[`HoraFin_${dia}`]

        if (horaInicio && horaFin) {
          ranges[dia] = {
            min: moment(horaInicio).toDate(),
            max: moment(horaFin).toDate()
          }
        }
      })

      setTimeRangeByDay(ranges)
    } catch (error) {
      console.error('Error obteniendo disponibilidad:', error)
    }
  }

  fetchDisponibilidad()
}, [UserInfo.empresaId])

  // Validate time is within business hours
  // const validateTimeRange = (selectedDate: Date | null): boolean => {
  //   if (!selectedDate) return false
  //   const hours = moment(selectedDate).hours()
  //   const minutes = moment(selectedDate).minutes()
  //   const totalMinutes = hours * 60 + minutes
  //   const minMinutes = 8 * 60  // 8:00 AM in minutes
  //   const maxMinutes = 17 * 60 // 5:00 PM in minutes

  //   return totalMinutes >= minMinutes && totalMinutes <= maxMinutes
  // }

  //const datarequest = UseFidelizacionHook(GetServices, UserInfo.empresaId)

  const [DataForm, SetDataForm] = useState<OperadoresType>([] as any)
  const [DataHorario, SetDataHorario] = useState<Horarios>([] as any)
  const [DataDisponibilidad, SetDataDisponibilidad] = useState<Disponibilidad>([] as any)
  const [DataServicios, SetDataServicios] = useState<Array<ServiciosTypes>>([])

  function getStyles(name: any, personName: any, theme: any) {
    return {
      fontWeight:
        personName.indexOf(name) === -1 ? theme.typography.fontWeightRegular : theme.typography.fontWeightMedium
    }
  }

  const [personName, setPersonName] = useState<Array<string>>([])
  const [serviceIds, setServiceId] = useState<Array<number>>([])

  const handleChange = (event: any) => {
    const {
      target: { value }
    } = event

    setPersonName(typeof value === 'string' ? value.split(',') : value)
  }

  const CurrentServicesSelected = (id: number) => {
    const index = serviceIds.indexOf(id)

    if (index !== -1) {
      serviceIds.splice(index, 1)

      setServiceId(prev => [...prev])
    } else {
      setServiceId(prev => [...prev, id])
    }
  }

  useEffect(() => {
    const initialData: OperadoresType = {
      Nombre: data?.Nombre || '',
      Telefono: data?.Telefono || '',
      Correo: data?.Correo || '',
      Cedula: data?.Cedula || '',
      Titulo: data?.Titulo || '',
      Id: data?.Id || 0,
      empresaId: UserInfo.empresaId || 0,
      isEnable: data?.isEnable || false,
      FechaCreacion: '',
      Image_Url: data?.Image_Url || '',
      Servicio: []
    }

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

    SetDataForm(initialData)
    SetDataHorario(initialData2)
    SetDataDisponibilidad(initialData3)

    GetServices(UserInfo.empresaId).then(response => {
      if (Array.isArray(response.result)) {
        SetDataServicios(response.result)
      }
    })

    if (servicios !== undefined) {
      if (Array.isArray(servicios)) {
        servicios.map(item => {
          setServiceId(prev => [...prev, item.ServicioId])
        })
        servicios.map(item => {
          setPersonName(prev => [...prev, item.Nombre])
        })
      }
    }
  }, [data])

  const params = useParams()
  const { lang: locale } = useParams()
  const router = useRouter()

  const [files, setFiles] = useState<File[]>([])

  const [time] = useState<Date | null | undefined>(new Date())

  // Hooks
  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
    },
    onDropRejected: () => {
      toast.error(TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.fotoError, {
        autoClose: 3000
      })
    }
  })

  const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
    } else {
      return <i className='tabler-file-description' />
    }
  }

  const theme = useTheme()

  const handleRemoveFile = (file: FileProp) => {
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)

    setFiles([...filtered])
  }

  const HandlerOperador = async () => {
    // const ImageData = new FormData()

    // ImageData.append('file', files[0])

    // const response = await fetch(`/api/Empresa`, {
    //   body: ImageData,
    //   method: 'POST'
    // })

    // const res = await response.json()

    // const { url } = res

    // DataForm.Image_Url = url

    DataForm.Servicio = serviceIds

    if (DataForm.Id > 0) {
      await UpdateOperador(DataForm, DataHorario, DataDisponibilidad)
    } else {
      await CreateOperador(DataForm, DataHorario, DataDisponibilidad)
    }

    router.push(getLocalizedUrl(`Reservaciones/Configuracion`, locale as Locale))
  }

  const fileList = files.map((file: FileProp) => (
    <ListItem key={file.name}>
      <div className='file-details'>
        <div className='file-preview'>{renderFilePreview(file)}</div>
        <div>
          <Typography className='file-name'>{file.name}</Typography>
          <Typography className='file-size' variant='body2'>
            {Math.round(file.size / 100) / 10 > 1000
              ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
              : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`}
          </Typography>
        </div>
      </div>
      <IconButton onClick={() => handleRemoveFile(file)}>
        <i className='tabler-x text-xl' />
      </IconButton>
    </ListItem>
  ))

  return (
    <>
      <Card>
        <CardHeader title={'Informacion General'} />
        <CardContent>
          <Grid container justifyContent={'center'} spacing={{ xs: 3, sm: 8 }}>
            <Grid item xs={6} md={6} lg={7}>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Typography>Nombre</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='nombreOperador'
                    value={DataForm?.Nombre}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.nombreOperador}
                    onChange={e => SetDataForm({ ...DataForm, Nombre: e.target.value })}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Cedula</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='Cedula'
                    value={DataForm?.Cedula}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.cedula}
                    onChange={e => SetDataForm({ ...DataForm, Cedula: e.target.value })}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Email</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='email'
                    value={DataForm?.Correo}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.correo}
                    onChange={e => SetDataForm({ ...DataForm, Correo: e.target.value })}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Telefono</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='whatsapp'
                    value={DataForm?.Telefono}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.whatsapp}
                    onChange={e => SetDataForm({ ...DataForm, Telefono: e.target.value })}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Titulo</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='puesto'
                    value={DataForm?.Titulo}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.puesto}
                    onChange={e => SetDataForm({ ...DataForm, Titulo: e.target.value })}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Servicios</Typography>
                  <FormControl fullWidth className='mt-3'>
                    <Select
                      className='h-[38px]'
                      multiple
                      displayEmpty
                      value={personName}
                      onChange={handleChange}
                      input={<OutlinedInput />}
                      renderValue={selected => {
                        if (selected.length === 0) {
                          return <em>Servicios...</em>
                        }

                        return selected.join(', ')
                      }}
                    >
                      {DataServicios?.map(x => (
                        <MenuItem
                          key={x.Id}
                          value={x.Nombre}
                          style={getStyles(x.Nombre, personName, theme)}
                          onClick={() => {
                            CurrentServicesSelected(x.Id)
                          }}
                        >
                          {x.Nombre}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Typography>Status</Typography>
                  <Switch
                    checked={DataForm.isEnable ?? true}
                    onChange={x => SetDataForm({ ...DataForm, isEnable: x.target.checked })}
                    inputProps={{ 'aria-label': 'controlled' }}
                  />
                </Grid>
              </Grid>
            </Grid>
            {/* <CustomTextField
                    select
                    required
                    defaultValue='Activo'
                    label={'Servicios'}
                    id='disponibilidad'
                    value={
                      DataForm.isEnable == true
                        ? TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo
                        : TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo ||
                          TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo
                    }
                    onChange={e =>
                      SetDataForm({
                        ...DataForm,
                        isEnable:
                          e.target.value == TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo
                            ? true
                            : false
                      })
                    }
                    margin='dense'
                    fullWidth
                  >
                    <MenuItem value={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo}>
                      {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo}
                    </MenuItem>
                    <MenuItem value={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo}>
                      {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo}
                    </MenuItem>
                  </CustomTextField> */}

            <Grid
              item
              xs={4}
              style={{ borderRadius: '20px', border: 'dashed 3px #2F2B3D1F', width: '293px', height: '274px' }}
              justifyContent={'center'}
              textAlign={'center'}
              alignItems={'center'}
              marginLeft={20}
            >
              <div
                {...getRootProps({ className: 'dropzone' })}
                style={{ textAlign: 'center', justifyItems: 'center', alignItems: 'center', alignContent: 'center' }}
              >
                <input {...getInputProps()} />
                <div className='flex items-center flex-col'>
                  {DataForm.Image_Url ? (
                    <img
                      src={String(DataForm.Image_Url)}
                      alt='Uploaded'
                      width={'250px'}
                      height={'200px'}
                      style={{ borderRadius: '100px' }}
                    />
                  ) : files.length ? (
                    fileList
                  ) : (
                    <div className='flex items-center flex-col'>
                      <br />
                      <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                        <i className='tabler-camera-plus' />
                      </Avatar>
                    </div>
                  )}
                  <Typography variant='h5' className='mbe-2.5'>
                    {TraduccionPages(params)?.Compras.ComprasSubMenu.AñadirProducto.DropFiles}
                  </Typography>
                </div>
              </div>
            </Grid>

            <Grid
              container
              item
              xs={10.5}
              borderBottom={'1px'}
              style={{ borderBottomStyle: 'inset', borderBlockColor: 'opacity:0.22 #2F2B3D1F' }}
            >
              <Typography variant={'h3'}>Disponibilidad</Typography>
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
                  value={DataHorario?.HoraInicio_Lunes}
                  dateFormat='h:mm aa'
                  id='time-only-picker-desde-lunes'
                  maxTime={timeRangeByDay?.Lunes?.max}
                  minTime={timeRangeByDay?.Lunes?.min}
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
                  value={DataHorario?.HoraFin_Lunes}
                  id='time-only-picker-hasta-lunes'
                  maxTime={timeRangeByDay?.Lunes?.max}
                  minTime={timeRangeByDay?.Lunes?.min}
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
                  maxTime={timeRangeByDay?.Martes?.max}
                  minTime={timeRangeByDay?.Martes?.min}
                  value={DataHorario?.HoraInicio_Martes}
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
                  maxTime={timeRangeByDay?.Martes?.max}
                  minTime={timeRangeByDay?.Martes?.min}
                  value={DataHorario?.HoraFin_Martes}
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
                  value={DataHorario?.HoraInicio_Miercoles}
                  dateFormat='h:mm aa'
                  id='time-only-picker-desde-miercoles'
                  maxTime={timeRangeByDay?.Miercoles?.max}
                  minTime={timeRangeByDay?.Miercoles?.min}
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
                  value={DataHorario?.HoraFin_Miercoles}
                  dateFormat='h:mm aa'
                  id='time-only-picker-hasta-miercoles'
                  maxTime={timeRangeByDay?.Miercoles?.max}
                  minTime={timeRangeByDay?.Miercoles?.min}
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
                  showTimeSelectOnly
                  selected={time}
                  timeIntervals={15}
                  dateFormat='h:mm aa'
                  value={DataHorario.HoraInicio_Jueves}
                  id='time-only-picker-desde-jueves'
                  maxTime={timeRangeByDay?.Jueves?.max}
                  minTime={timeRangeByDay?.Jueves?.min}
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
                  value={DataHorario.HoraFin_Jueves}
                  id='time-only-picker-hasta-jueves'
                  maxTime={timeRangeByDay?.Jueves?.max}
                  minTime={timeRangeByDay?.Jueves?.min}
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
                  value={DataHorario.HoraInicio_Viernes}
                  id='time-only-picker-desde-viernes'
                  maxDate={timeRangeByDay?.Viernes?.max}
                  minDate={timeRangeByDay?.Viernes?.min}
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
                  value={DataHorario.HoraFin_Viernes}
                  id='time-only-picker-hasta-viernes'
                  maxDate={timeRangeByDay?.Viernes?.max}
                  minDate={timeRangeByDay?.Viernes?.min}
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
                  value={DataHorario.HoraInicio_Sabado}
                  id='time-only-picker-desde-sabado'
                  maxDate={timeRangeByDay?.Sabado?.max}
                  minDate={timeRangeByDay?.Sabado?.min}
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
                  value={DataHorario.HoraFin_Sabado}
                  id='time-only-picker-hasta-sabado'
                  maxDate={timeRangeByDay?.Sabado?.max}
                  minDate={timeRangeByDay?.Sabado?.min}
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
                  value={DataHorario.HoraInicio_Domingo}
                  dateFormat='h:mm aa'
                  id='time-only-picker-desde-domingo'
                  maxTime={timeRangeByDay?.Domingo?.max}
                  minTime={timeRangeByDay?.Domingo?.min}
                  onChange={(date: Date) => SetDataHorario({ ...DataHorario, HoraInicio_Domingo: date.toUTCString() })}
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
                  value={DataHorario.HoraFin_Domingo}
                  id='time-only-picker-hasta-domingo'
                  maxTime={timeRangeByDay?.Domingo?.max}
                  minTime={timeRangeByDay?.Domingo?.min}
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

export default OperadoresComponent
