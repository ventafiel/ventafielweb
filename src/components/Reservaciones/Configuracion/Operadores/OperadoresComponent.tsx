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
import { GetDisponibilidad, GetServices, GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { normalizeReservacionesSucursalOptions } from '../Localidades/sucursalContext'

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
  const [timeRangeByDay, setTimeRangeByDay] = useState<{ [key: string]: { min: Date; max: Date } }>({})
  const [companyDaysEnabled, setCompanyDaysEnabled] = useState<{ [key: string]: boolean }>({})
  const [selectedSucursal, setSelectedSucursal] = useState<number>(Number(UserInfo?.sucursalId ?? UserInfo?.SucursalId ?? UserInfo?.empresaId ?? 0))

  const [DataForm, SetDataForm] = useState<OperadoresType>({} as OperadoresType)
  const [DataHorario, SetDataHorario] = useState<Horarios>({} as Horarios)
  const [DataDisponibilidad, SetDataDisponibilidad] = useState<Disponibilidad>({} as Disponibilidad)
  const [DataServicios, SetDataServicios] = useState<Array<ServiciosTypes>>([])
  const [sucursales, setSucursales] = useState<any[]>([])

  function getStyles(name: any, personName: any, theme: any) {
    return {
      fontWeight:
        personName.indexOf(name) === -1 ? theme.typography.fontWeightRegular : theme.typography.fontWeightMedium
    }
  }

  const [personName, setPersonName] = useState<Array<string>>([])
  const [serviceIds, setServiceId] = useState<Array<number>>([])

  useEffect(() => {
    const fetchDisponibilidad = async () => {
      try {
        const response = await GetDisponibilidad({
          empresaId: UserInfo.empresaId,
          sucursalId: selectedSucursal > 0 ? selectedSucursal : UserInfo.empresaId
        })

        const horario = response?.horario?.[0]
        const disponibilidadEmpresa = response?.disponibilidad?.[0]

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
        const enabledDays: { [key: string]: boolean } = {}

        dias.forEach(dia => {
          const horaInicio = horario[`HoraInicio_${dia}`]
          const horaFin = horario[`HoraFin_${dia}`]
          const dayEnabled = Boolean(disponibilidadEmpresa?.[dia])

          enabledDays[dia] = dayEnabled

          if (dayEnabled && horaInicio && horaFin) {
            ranges[dia] = {
              min: moment(horaInicio).toDate(),
              max: moment(horaFin).toDate()
            }
          }
        })

        setTimeRangeByDay(ranges)
        setCompanyDaysEnabled(enabledDays)

        SetDataDisponibilidad(prev => ({
          ...prev,
          Lunes: enabledDays.Lunes ? prev.Lunes : false,
          Martes: enabledDays.Martes ? prev.Martes : false,
          Miercoles: enabledDays.Miercoles ? prev.Miercoles : false,
          Jueves: enabledDays.Jueves ? prev.Jueves : false,
          Viernes: enabledDays.Viernes ? prev.Viernes : false,
          Sabado: enabledDays.Sabado ? prev.Sabado : false,
          Domingo: enabledDays.Domingo ? prev.Domingo : false
        }))
      } catch (error) {
        console.error('Error obteniendo disponibilidad:', error)
      }
    }

    fetchDisponibilidad()
  }, [UserInfo.empresaId, selectedSucursal])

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
      Martes: disponibilidad?.Martes || false,
      Miercoles: disponibilidad?.Miercoles || false,
      Jueves: disponibilidad?.Jueves || false,
      Viernes: disponibilidad?.Viernes || false,
      Sabado: disponibilidad?.Sabado || false,
      Domingo: disponibilidad?.Domingo || false
    }

    SetDataForm(initialData)
    SetDataHorario(initialData2)
    SetDataDisponibilidad(initialData3)
    setSelectedSucursal(Number((data as any)?.SucursalId ?? UserInfo.sucursalId ?? UserInfo.SucursalId ?? UserInfo.empresaId ?? 0))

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
  }, [data, Horarios, disponibilidad, servicios, UserInfo.empresaId, UserInfo.sucursalId, UserInfo.SucursalId])

  useEffect(() => {
    let mounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: UserInfo.empresaId })

        if (!mounted) return

        setSucursales(
          normalizeReservacionesSucursalOptions(response, {
            empresaId: Number(UserInfo.empresaId),
            rnc: UserInfo.rnc,
            nombre: UserInfo.empresaName ?? UserInfo.empresa ?? UserInfo.nombreEmpresa ?? 'Sucursal principal'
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
  }, [UserInfo.empresaId, UserInfo.rnc, UserInfo.empresaName, UserInfo.empresa, UserInfo.nombreEmpresa])

  const getDayTranslation = (day: string) => {
    const translations = TraduccionPages(params)?.Reseervaciones?.ConfiguracionOperadores;
    const dayKey = day.toLowerCase();

    switch (dayKey) {
      case 'lunes': return translations?.lunes;
      case 'martes': return translations?.martes;
      case 'miercoles': return translations?.miercoles;
      case 'jueves': return translations?.jueves;
      case 'viernes': return translations?.viernes;
      case 'sabado': return translations?.sabado;
      case 'domingo': return translations?.domingo;
      default: return day;
    }
  };

  const params = useParams()
  const { lang: locale } = useParams()
  const router = useRouter()

  const [files, setFiles] = useState<File[]>([])
  const [time] = useState<Date | null | undefined>(new Date())

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada'))
      reader.readAsDataURL(file)
    })

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: async (acceptedFiles: File[]) => {
      const uploadedFiles = acceptedFiles.map((file: File) => Object.assign(file))

      setFiles(uploadedFiles)

      if (uploadedFiles.length > 0) {
        const file = uploadedFiles[0]
        const dataUrl = await readFileAsDataUrl(file)

        SetDataForm(prev => ({
          ...prev,
          Image_Url: dataUrl
        }))
      }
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

    if (filtered.length === 0) {
      SetDataForm(prev => ({
        ...prev,
        Image_Url: ''
      }))
    }
  }

  // Función para formatear las horas a "2025-06-18 HH:MM:SS"
  const formatTimeToDateTime = (timeString: string): string => {
    if (!timeString || timeString === '00:00 am') return '0001-01-01 00:00:00'; // Valor por defecto para no disponible
    const fixedDate: string = '2025-06-18'; // Fecha fija como en el ejemplo
    const time: string = moment(timeString, 'h:mm a').format('HH:mm:ss'); // Convierte la hora al formato 24h

    return `${fixedDate} ${time}`; // Combina fecha fija y hora
  }

  const HandlerOperador = async () => {
    DataForm.Servicio = serviceIds

    // Formatear los horarios antes de enviar
    const formattedHorarios = {
      HoraInicio_Lunes: formatTimeToDateTime(DataHorario.HoraInicio_Lunes),
      HoraFin_Lunes: formatTimeToDateTime(DataHorario.HoraFin_Lunes),
      HoraInicio_Martes: formatTimeToDateTime(DataHorario.HoraInicio_Martes),
      HoraFin_Martes: formatTimeToDateTime(DataHorario.HoraFin_Martes),
      HoraInicio_Miercoles: formatTimeToDateTime(DataHorario.HoraInicio_Miercoles),
      HoraFin_Miercoles: formatTimeToDateTime(DataHorario.HoraFin_Miercoles),
      HoraInicio_Jueves: formatTimeToDateTime(DataHorario.HoraInicio_Jueves),
      HoraFin_Jueves: formatTimeToDateTime(DataHorario.HoraFin_Jueves),
      HoraInicio_Viernes: formatTimeToDateTime(DataHorario.HoraInicio_Viernes),
      HoraFin_Viernes: formatTimeToDateTime(DataHorario.HoraFin_Viernes),
      HoraInicio_Sabado: formatTimeToDateTime(DataHorario.HoraInicio_Sabado),
      HoraFin_Sabado: formatTimeToDateTime(DataHorario.HoraFin_Sabado),
      HoraInicio_Domingo: formatTimeToDateTime(DataHorario.HoraInicio_Domingo),
      HoraFin_Domingo: formatTimeToDateTime(DataHorario.HoraFin_Domingo),
    }

    const operadorPayload: any = {
      ...DataForm
    }

    operadorPayload.EmpresaId = UserInfo.empresaId
    operadorPayload.empresaId = UserInfo.empresaId
    operadorPayload.SucursalId = selectedSucursal > 0 ? selectedSucursal : Number(UserInfo.empresaId)

    if (DataForm.Id > 0) {
      await UpdateOperador({ ...operadorPayload, usuarioid: UserInfo.usuarioid }, formattedHorarios, DataDisponibilidad)
    } else {
      await CreateOperador(operadorPayload, formattedHorarios, DataDisponibilidad)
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
        <CardHeader title={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.informacionGeneral ?? 'General Information'} />
        <CardContent>
          <Grid container justifyContent={'center'} spacing={{ xs: 3, sm: 8 }}>
            <Grid item xs={6} md={6} lg={7}>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.nombre ?? 'Name'}</Typography>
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
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.cedula ?? 'ID'}</Typography>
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
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.correo ?? 'Email'}</Typography>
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
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.whatsapp ?? 'Phone'}</Typography>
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
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.puesto ?? 'Title'}</Typography>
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
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.sucursal ?? 'Branch'}</Typography>
                  <CustomTextField
                    select
                    className='h-[38px]'
                    value={selectedSucursal}
                    onChange={e => setSelectedSucursal(Number(e.target.value))}
                    margin='dense'
                    fullWidth
                  >
                    {sucursales.length === 0 ? (
                      <MenuItem value={Number(UserInfo.empresaId)}>
                        {UserInfo.empresaName ?? UserInfo.empresa ?? UserInfo.nombreEmpresa ?? 'Sucursal principal'}
                      </MenuItem>
                    ) : (
                      sucursales.map((sucursal: any) => (
                        <MenuItem key={sucursal.empresaId} value={Number(sucursal.empresaId)}>
                          {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
                        </MenuItem>
                      ))
                    )}
                  </CustomTextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.servicios ?? 'Services'}</Typography>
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
                          return <em>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.servicios ?? 'Services'}...</em>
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
                  <Typography>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.status ?? 'Status'}</Typography>
                  <Switch
                    checked={DataForm.isEnable ?? true}
                    onChange={x => SetDataForm({ ...DataForm, isEnable: x.target.checked })}
                    inputProps={{ 'aria-label': 'controlled' }}
                  />
                </Grid>
              </Grid>
            </Grid>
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
              <Typography variant={'h3'}>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.disponibilidad ?? 'Availability'}</Typography>
            </Grid>
            <Grid item xs={12} container justifyContent={'center'} marginLeft={7}>
              {['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'].map(dia => {
                const empresaTieneDisponibilidad = companyDaysEnabled[dia] ?? false

                return (
                  <Grid
                    key={dia}
                    xs={1.6}
                    sx={{
                      opacity: empresaTieneDisponibilidad ? 1 : 0.42,
                      pointerEvents: empresaTieneDisponibilidad ? 'auto' : 'none'
                    }}
                  >
                    <Checkbox
                      checked={empresaTieneDisponibilidad && (DataDisponibilidad[dia as keyof Disponibilidad] ?? false)}
                      disabled={!empresaTieneDisponibilidad}
                      onChange={(e, value) => {
                        if (!empresaTieneDisponibilidad) return

                        SetDataDisponibilidad({ ...DataDisponibilidad, [dia as keyof Disponibilidad]: value })
                      }}
                    />
                    <label style={{ opacity: empresaTieneDisponibilidad ? 1 : 0.6 }}>{getDayTranslation(dia)}</label>
                    <br />
                    <AppReactDatepicker
                      className='is-[100px]'
                      showTimeSelect
                      placeholderText='Desde'
                      selected={time}
                      timeIntervals={15}
                      showTimeSelectOnly
                      value={DataHorario[`HoraInicio_${dia}` as keyof Horarios]}
                      dateFormat='h:mm aa'
                      id={`time-only-picker-desde-${dia.toLowerCase()}`}
                      maxTime={timeRangeByDay[dia]?.max}
                      minTime={timeRangeByDay[dia]?.min}
                      disabled={!empresaTieneDisponibilidad || !DataDisponibilidad[dia as keyof Disponibilidad]}
                      onChange={(date: Date) => {
                        if (!empresaTieneDisponibilidad || !DataDisponibilidad[dia as keyof Disponibilidad]) return

                        SetDataHorario({ ...DataHorario, [`HoraInicio_${dia}`]: moment(date).format('h:mm a') })
                      }}
                      customInput={<CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth />}
                    />
                    <br />
                    <AppReactDatepicker
                      className='is-[100px]'
                      showTimeSelect
                      selected={time}
                      timeIntervals={15}
                      showTimeSelectOnly
                      dateFormat='h:mm aa'
                      value={DataHorario[`HoraFin_${dia}` as keyof Horarios]}
                      id={`time-only-picker-hasta-${dia.toLowerCase()}`}
                      maxTime={timeRangeByDay[dia]?.max}
                      minTime={timeRangeByDay[dia]?.min}
                      disabled={!empresaTieneDisponibilidad || !DataDisponibilidad[dia as keyof Disponibilidad]}
                      onChange={(date: Date) => {
                        if (!empresaTieneDisponibilidad || !DataDisponibilidad[dia as keyof Disponibilidad]) return

                        SetDataHorario({ ...DataHorario, [`HoraFin_${dia}`]: moment(date).format('h:mm a') })
                      }}
                      customInput={<CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth />}
                    />
                  </Grid>
                )
              })}
            </Grid>
            <Grid item xs={12} marginLeft={125}>
              <div className='flex items-center gap-4'>
                <Button
                  variant='tonal'
                  color='secondary'
                  type='reset'
                  href={getLocalizedUrl(`Reservaciones/Configuracion`, locale as Locale)}
                >
                  {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.botonCancelar ?? 'Cancel'}
                </Button>
                <Button variant='contained' color='primary' onClick={() => HandlerOperador()}>
                  {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.botonGuardar ?? 'Save'}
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
