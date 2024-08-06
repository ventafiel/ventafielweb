'use client'
import { useState } from 'react'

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

type FileProp = {
  name: string
  type: string
  size: number
}

const OperadoresComponent = () => {
  const params = useParams()
  const { lang: locale } = useParams()

  const [files, setFiles] = useState<File[]>([])

  const [time, setTime] = useState<Date | null | undefined>(new Date())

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
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.nombreOperador}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='cedula'
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.cedula}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='email'
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.correo}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='whatsapp'
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.whatsapp}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='puesto'
                    label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.puesto}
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
                  <Checkbox />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.lunes}</label>
                  <br/>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    placeholderText='Desde'
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-lunes'
                    onChange={(date: Date) => setTime(date)}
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
                    id='time-only-picker-hasta-lunes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6} >
                  <Checkbox />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.martes}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-martes'
                    onChange={(date: Date) => setTime(date)}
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
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6} >
                  <Checkbox />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.miercoles}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-miercoles'
                    onChange={(date: Date) => setTime(date)}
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
                    id='time-only-picker-hasta-miercoles'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6}>
                  <Checkbox />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.jueves}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-jueves'
                    onChange={(date: Date) => setTime(date)}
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
                    id='time-only-picker-hasta-jueves'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid  xs={1.6} >
                  <Checkbox />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.viernes}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-viernes'
                    onChange={(date: Date) => setTime(date)}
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
                    id='time-only-picker-hasta-viernes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid xs={1.6}>
                  <Checkbox />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.sabado}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-sabado'
                    onChange={(date: Date) => setTime(date)}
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
                    id='time-only-picker-hasta-sabado'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid xs={1.6} >
                  <Checkbox />
                  <label>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.domingo}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-domingo'
                    onChange={(date: Date) => setTime(date)}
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
                    id='time-only-picker-hasta-domingo'
                    onChange={(date: Date) => setTime(date)}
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
              <Button variant='contained' color='primary' type='submit'>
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
