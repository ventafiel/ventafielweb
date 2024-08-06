'use client'
import { useEffect, useState } from 'react'

// MUI Imports
import MenuItem from '@mui/material/MenuItem'

import List from '@mui/material/List'
import Avatar from '@mui/material/Avatar'
import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { toast } from 'react-toastify'
import { useDropzone } from 'react-dropzone'

//import DialogContentText from '@mui/material/DialogContentText'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { Button, Card, CardContent, CardHeader, Checkbox, Grid } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { getLocalizedUrl } from '@/utils/i18n'
import { Locale } from '@/configs/i18n'
import { OperadoresType } from '@/types/apps/Reservaciones/OperadoresTypes'
import moment from 'moment'
import { CreateOperador } from '@/libs/ReservacionesApi/OperadoresRequest'

type FileProp = {
  name: string
  type: string
  size: number
}

type OperariosData = {
  data: OperadoresType,
  Horarios: Horarios,
  disponibilidad: Disponibilidad
}

type Disponibilidad = {
  lunes: boolean;
  martes: boolean;
  miercoles: boolean;
  jueves: boolean;
  viernes: boolean;
  sabado: boolean;
  domingo: boolean;
}

type Horarios = {
  LunesDesde: string,
  LunesHasta: string,
  MartesDesde: string,
  MartesHasta: string,
  MiercolesDesde: string,
  MiercolesHasta: string,
  JuevesDesde: string,
  JuevesHasta: string,
  ViernesDesde: string,
  ViernesHasta: string,
  SabadoDesde: string,
  SabadoHasta: string,
  DomingoDesde: string,
  DomingoHasta: string,
}


const OperadoresComponent = ({data, Horarios, disponibilidad}: OperariosData) => {

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)
  
  const initialData: OperadoresType = {
    nombre: data?.nombre || '',
    telefono: data?.telefono || '',
    correo: data?.correo || '',
    cedula: data?.cedula || '',
    titulo: data?.titulo || '',
    id: data?.id || 0,
    empresaId: UserInfo.empresaId || 0,
    isEnable: data?.isEnable || false,
    fechaCreacion: ''
  }

  const initialData2: Horarios = {
    LunesDesde: moment(Horarios?.LunesDesde).format('h:mm a') || '',
    LunesHasta: moment(Horarios?.LunesHasta || new Date()).format('h:mm a'),
    MartesDesde: moment(Horarios?.MartesDesde || new Date()).format('h:mm a'),
    MartesHasta: moment(Horarios?.MartesHasta || new Date()).format('h:mm a'),
    MiercolesDesde: moment(Horarios?.MiercolesDesde || new Date()).format('h:mm a'),
    MiercolesHasta: moment(Horarios?.MiercolesHasta || new Date()).format('h:mm a'),
    JuevesDesde: moment(Horarios?.JuevesDesde || new Date()).format('h:mm a'),
    JuevesHasta: moment(Horarios?.JuevesHasta || new Date()).format('h:mm a'),
    ViernesDesde: moment(Horarios?.ViernesDesde || new Date()).format('h:mm a'),
    ViernesHasta: moment(Horarios?.ViernesHasta || new Date()).format('h:mm a'),
    SabadoDesde: moment(Horarios?.SabadoDesde || new Date()).format('h:mm a'),
    SabadoHasta: moment(Horarios?.SabadoHasta || new Date()).format('h:mm a'),
    DomingoDesde: moment(Horarios?.DomingoDesde || new Date()).format('h:mm a'),
    DomingoHasta: moment(Horarios?.DomingoHasta || new Date()).format('h:mm a'),
  }

  const initialData3: Disponibilidad = {
    lunes: disponibilidad?.lunes || false,
    martes: disponibilidad?.martes || false,
    miercoles: disponibilidad?.miercoles || false,
    jueves: disponibilidad?.jueves || false,
    viernes: disponibilidad?.viernes || false,
    sabado: disponibilidad?.sabado || false,
    domingo: disponibilidad?.domingo || false,
  }

 const [DataForm, SetDataForm] = useState<OperadoresType>(initialData)
 const [DataHorario, SetDataHorario] = useState<Horarios>(initialData2)
 const [DataDisponibilidad, SetDataDisponibilidad] = useState<Disponibilidad>(initialData3)


  const params = useParams()
  const { lang: locale } = useParams()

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

  const handleRemoveFile = (file: FileProp) => {
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)

    setFiles([...filtered])
  }

  const HandlerOperador = async () => {
    await CreateOperador(DataForm,DataHorario, DataDisponibilidad)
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
      <CardHeader title={'Informacion General'}/>
      <CardContent>
      <Grid container justifyContent={'center'} spacing={{xs:3, sm:8}}>

            <Grid item xs={6} md={6} lg={7}>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <CustomTextField
                    required
                    id='nombreOperador'
                    value={DataForm.nombre}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.nombreOperador}
                    onChange={e=> SetDataForm({...DataForm, nombre: e.target.value})}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='cedula'
                    value={DataForm.cedula}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.cedula}
                    onChange={e=> SetDataForm({...DataForm, cedula: e.target.value})}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='email'
                    value={DataForm.correo}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.correo}
                    onChange={e=> SetDataForm({...DataForm, correo: e.target.value})}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='whatsapp'
                    value={DataForm.telefono}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.whatsapp}
                    onChange={e=> SetDataForm({...DataForm, telefono: e.target.value})}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='puesto'
                    value={DataForm.titulo}
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.puesto}
                    onChange={e=> SetDataForm({...DataForm, titulo: e.target.value})}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    select
                    required
                    defaultValue='Activo'
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.disponibilidad}
                    id='disponibilidad'
                    value={DataForm.isEnable == true ? TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo : TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo || TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo}
                    onChange={e=> SetDataForm({...DataForm, isEnable: e.target.value == TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo ? true : false})}
                    margin='dense'
                    fullWidth
                  >
                    <MenuItem value={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo}>
                      {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.activo}
                    </MenuItem>
                    <MenuItem value={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo}>
                      {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.incativo}
                    </MenuItem>
                  </CustomTextField>
                </div>
              </div>
            </Grid>

            <Grid item xs={3}  
           style={{ borderRadius: '20px', border: 'dashed 3px #2F2B3D1F', width: '293px', height: '274px' }} 
            display='flex'
            justifyContent='center'
            textAlign={'center'} 
            alignItems={'center'} 
            marginLeft={20}>
              <div {...getRootProps({ className: 'dropzone' })} >
                <div                       
                  className='flex items-center flex-col'
                  style={{ alignItems: 'center', alignContent: 'center' }}>
                <input {...getInputProps()} />

                {/* <Avatar variant='rounded'  className='bs-12 is-12 mbe-9 mr-4'>
                  <i className='tabler-camera-plus' />
                </Avatar> */}

                </div>
                <div>
                  <Typography variant='h4' className='mbe-2.5'>
                    {TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.subirFoto}
                  </Typography>
                  <Button
                  color='primary'
                  variant='tonal'>
                    Buscar Imagen
                  </Button>
                </div>
              </div>
              {files.length ? (
                <>
                  <List>{fileList}</List>
                </>
              ) : null}
            </Grid>

            <Grid 
            container 
            item xs={10.5} 
            borderBottom={'1px'} 
            style={{borderBottomStyle: 'inset', borderBlockColor : 'opacity:0.22 #2F2B3D1F'}} >
            <Typography  variant={'h3'}>Disponibilidad</Typography>
            </Grid>
            
            <Grid item xs={12}  container justifyContent={'center'} marginLeft={7} >
                <Grid xs={1.6}>
                  <Checkbox checked={DataDisponibilidad.lunes} onChange={(e, value) => SetDataDisponibilidad({...DataDisponibilidad, lunes: value})} />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.lunes}</label>
                  <br/>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    placeholderText='Desde'
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    value={DataHorario.LunesDesde}
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-lunes'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, LunesDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <br/>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.LunesHasta}
                    id='time-only-picker-hasta-lunes'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, LunesHasta:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6} >
                  <Checkbox checked={DataDisponibilidad.martes} onChange={(e, value) => SetDataDisponibilidad({...DataDisponibilidad, martes: value})} />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.martes}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-martes'
                    value={DataHorario.MartesDesde}
                    onChange={(date: Date) => SetDataHorario({...DataHorario, MartesDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <br/>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-martes'
                    value={DataHorario.MartesHasta}
                    onChange={(date: Date) => SetDataHorario({...DataHorario, MartesHasta:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6} >
                  <Checkbox checked={DataDisponibilidad.miercoles} onChange={(e, value) => SetDataDisponibilidad({...DataDisponibilidad, miercoles: value})}/>
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.miercoles}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    value={DataHorario.MiercolesDesde}
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-miercoles'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, MiercolesDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <br/>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    value={DataHorario.MiercolesHasta}
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-miercoles'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, MiercolesHasta:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6}>
                  <Checkbox checked={DataDisponibilidad.jueves} onChange={(e, value) => SetDataDisponibilidad({...DataDisponibilidad, jueves: value})}/>
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.jueves}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.JuevesDesde}
                    id='time-only-picker-desde-jueves'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, JuevesDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <br/>
                  <AppReactDatepicker
                    showTimeSelect
                    className='is-[100px]'
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.JuevesHasta}
                    id='time-only-picker-hasta-jueves'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, JuevesHasta:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6} >
                  <Checkbox checked={DataDisponibilidad.viernes} onChange={(e, value) => SetDataDisponibilidad({...DataDisponibilidad, viernes: value})}/>
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.viernes}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.ViernesDesde}
                    id='time-only-picker-desde-viernes'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, ViernesDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <br/>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.ViernesHasta}
                    id='time-only-picker-hasta-viernes'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, ViernesDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid xs={1.6}>
                  <Checkbox checked={DataDisponibilidad.sabado} onChange={(e, value) => SetDataDisponibilidad({...DataDisponibilidad, sabado: value})} />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.sabado}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.SabadoDesde}
                    id='time-only-picker-desde-sabado'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, SabadoDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <br/>
                  
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.SabadoHasta}
                    id='time-only-picker-hasta-sabado'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, SabadoHasta:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid xs={1.6} >
                  <Checkbox checked={DataDisponibilidad.domingo} onChange={(e, value) => SetDataDisponibilidad({...DataDisponibilidad, domingo: value})}/>
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.domingo}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    value={DataHorario.DomingoDesde}
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-domingo'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, DomingoDesde:moment(date).format('h:mm a')})}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <br/>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    value={DataHorario.DomingoHasta}
                    id='time-only-picker-hasta-domingo'
                    onChange={(date: Date) => SetDataHorario({...DataHorario, DomingoHasta:moment(date).format('h:mm a')})}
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
                <Button variant='tonal' color='secondary' type='reset' href={getLocalizedUrl(`Reservaciones/Configuracion`, locale as Locale)}>
                Cancelar
              </Button>
              <Button variant='contained' color='primary'  onClick={()=> HandlerOperador()} href={getLocalizedUrl(`Reservaciones/Configuracion`, locale as Locale)}>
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
