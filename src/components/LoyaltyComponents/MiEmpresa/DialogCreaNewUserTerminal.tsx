'use client'

import DialogCloseButton from '@/components/utils/DialogCloseButton'
import {
  CardContent,
  Dialog,
  Button,
  DialogContent,
  DialogTitle,
  Grid,
  Typography,
  IconButton,
  Avatar,
  MenuItem
} from '@mui/material'
import classnames from 'classnames'
import { useEffect, useState } from 'react'

import { TraduccionPages } from '@/utils/TraduccionPages'
import CustomTextField from '@core/components/mui/TextField'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import { useForm, Controller } from 'react-hook-form'
import { InsertUsuarioTerminale, ModificarUsuarioTerminal } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import Alert from '@mui/material/Alert'
import { useDropzone } from 'react-dropzone'
import { makeStyles } from '@mui/styles'
import { useTour } from '@reactour/tour'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type Prop = {
  open: boolean
  onClose: () => void
  Refrescardata: () => void

  params: any
  datos: any
}

type User = {
  Photo?: string
  usuario?: string
  clave?: string
  correo?: string
  usuarioId?: string
  turno?: string
  cedula?: string
  Rol?: number
  limite?: number
  administrador?: string
  recarga_celular?: number
}

type AddGeneralsDatainfoEmpresa = {
  data?: User
}

export default function DialogCreaNewUserTerminal({ open, onClose, params, datos, Refrescardata }: Prop) {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 37) {
      setCurrentStep(37)
    }
  })
  let pass = false

  const Values = JSON.parse(localStorage.getItem('Values')!)

  if (datos.usuarioId > 0) {
    pass = false
  } else {
    pass = true
  }

  const [isPasswordShown] = useState(false)

  const [data] = useState({
    Photo: '',
    usuario: '',
    clave: '0000',
    correo: '',
    turno: '',
    cedula: '',
    Rol: 0,
    limite: 0,
    administrador: 'S',
    recarga_celular: 1,
    usuarioId: '[Codigo Automatico]'
  })

  const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
    Photo: data.Photo,
    usuario: data.usuario,
    clave: data.clave,
    correo: data.correo,
    Rol: data.Rol,
    administrador: data.administrador,
    recarga_celular: data.recarga_celular,
    usuarioId: data.usuarioId,
    cedula: data.cedula,
    turno: data.turno,
    limite: data.limite
  }

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [Data, setData] = useState<User>(initialgenearlData)

  const useStyles = makeStyles({
    avatar: {
      width: 150,
      height: 150
    },
    image: {
      width: '100%',
      height: '100%',
      borderRadius: '50%'
    }
  })

  const classes = useStyles()

  const handleClose = () => {
    onClose()
    reset()
    reset(Data)
    reset(datos)
    setCurrentStep(38)
  }

  const dataStatus = [
    {
      name: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.MorningShift,
      id: 1
    },
    {
      name: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.AfternoonShift,
      id: 2
    },
    {
      name: TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.NightShift,
      id: 3
    }
  ]

  const [image, setImage] = useState<string | null>(null)

  // const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = event.target.files?.[0]

  //   if (file) {
  //     const reader = new FileReader()

  //     reader.onload = e => {
  //       setImage(e.target?.result as string)
  //     }

  //     reader.readAsDataURL(file)
  //   }
  // }

  // const [image, setImage] = useState<string | null>(null)
  const [foto, setFoto] = useState('')

  const UploadFile = async () => {
    if (files.length > 0 && files.length === 1) {
      const file = files[0]

      console.log('Selected file:', file)

      const formulario = new FormData()

      formulario.append('file', file)

      try {
        const resp = await fetch(imageUploadRoutes.Empresa, {
          body: formulario,
          method: 'POST'
        })

        if (!resp.ok) {
          throw new Error(`HTTP error! Status: ${resp.status}`)
        }

        const res = await resp.json()
        const { url } = res

        if (url) {
          setFoto(url)

          setAlert({ message: 'Imagen Publicada Correctamete', severity: 'success' })
        } else {
          console.error('URL not found in the response')

          return null
        }
      } catch (error) {
        console.error('Error uploading file:', error)

        return null
      }
    } else {
      console.log('No file selected or multiple files selected')

      return null
    }

    setCurrentStep(38)
  }

  // = dataFiltro.User?.map(x => x.foto)
  const [files, setFiles] = useState<File[]>([])

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))

      const file = acceptedFiles[0]
      const reader = new FileReader()

      reader.onload = () => {
        setImage(reader.result as string)
      }

      reader.readAsDataURL(file)
    }
  })

  const {
    control,
    reset,
    getValues,
    handleSubmit,
    formState: { errors }
  } = useForm<any>({
    defaultValues: {
      clave: '0000',
      administrador: data.administrador,
      recarga_celular: data.recarga_celular
    }
  })

  const onSubmit = async () => {
    setTimeout(() => {
      if (pass) {
        InsertUsuarioTerminale(getValues(), Values.rnc, foto).then(resp => {
          setAlert({ message: resp, severity: 'success' })
          handleClose()
          Refrescardata()
        })
      } else {
        ModificarUsuarioTerminal(getValues(), Values.rnc, foto, Values.usuarioid, Values.empresaId).then(resp => {
          setAlert({ message: resp, severity: 'success' })
          handleClose()
          Refrescardata()
        })
      }
    }, 1000)
    setCurrentStep(38)
  }

  useEffect(() => {
    if (Array.isArray(datos) && datos.length === 0) {
      setData(initialgenearlData)
      reset(Data)
    } else {
      reset(datos)
      setData(datos)
      setFoto(datos.foto)
    }
  }, [datos])

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  let titulo

  if (pass) {
    titulo = TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CrearUsuario
  } else {
    titulo = TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.ModificarUsuario
  }

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}

      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        fullWidth
        maxWidth='md'
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle align='center'>
          <Typography variant='h3' component='span'>
            {titulo}
          </Typography>
          <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent className='step-38'>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={2}>
              <Grid
                item
                xs={12}
                md={2}
                sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 30 }}
              >
                <div {...getRootProps()} style={{ display: 'inline-block' }}>
                  <input {...getInputProps()} />
                  <IconButton component='span' sx={{ marginRight: 10 }} className='step-37'>
                    <Avatar variant='circular' className={classes.avatar}>
                      {image ? (
                        <img src={image} alt='Uploaded' className={classes.image} />
                      ) : foto ? (
                        <img src={String(foto)} alt='Uploaded' className={classes.image} />
                      ) : (
                        <i className={classnames('tabler-camera-plus', 'text-[50px]')} />
                      )}
                    </Avatar>
                  </IconButton>
                </div>
              </Grid>
              <Grid item xs={12} md={10}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      {/* <CustomTextField label='Código' fullWidth value={Data.usuarioId} disabled /> */}
                      <Controller
                        name='usuario'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Nombre}
                            placeholder='John'
                            {...(errors.usuario && { error: true, helperText: 'This field is required.' })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Controller
                        name='cedula'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Cedula}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}></Grid>
                    <Grid item xs={12} sm={4} sx={{ marginTop: 5 }}>
                      {pass && (
                        <Controller
                          name='clave'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <CustomTextField
                              fullWidth
                              placeholder='············'
                              id='outlined-adornment-password'
                              type={isPasswordShown ? 'text' : 'password'}
                              {...field}
                              label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.clave}
                              {...(errors.clave && { error: true, helperText: 'This field is required.' })}
                            />
                          )}
                        />
                      )}
                    </Grid>
                    <Grid item xs={12} sm={4} sx={{ marginTop: 5 }}>
                      <Controller
                        name='turno'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.turno}
                            {...(errors.turno && { error: true, helperText: 'This field is required.' })}
                            select
                            required
                            id='select-company'
                            SelectProps={{ displayEmpty: true }}
                          >
                            {dataStatus.map((option: any) => (
                              <MenuItem key={option.id} value={option.id}>
                                {option.name}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4} sx={{ marginTop: 5 }}>
                      <Controller
                        name='limite'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <CustomTextField
                            {...field}
                            fullWidth
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.limite}
                            {...(errors.limite && { error: true, helperText: 'This field is required.' })}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={3} sx={{ marginTop: 5 }}>
                      <Controller
                        name='administrador'
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={field.value === 'S'}
                                onChange={e => field.onChange(e.target.checked ? 'S' : 'N')}
                              />
                            }
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.admin}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={5} sx={{ marginTop: 5 }}>
                      {/* <Controller
                        name='recarga_celular'
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={Boolean(field.value)}
                                onChange={e => field.onChange(e.target.checked ? 1 : 2)}
                              />
                            }
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Recarga}
                          />
                        )}
                      /> */}
                    </Grid>
                  </Grid>
                  <br />
                  <br />
                  <br />
                  <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3, marginRight: 40 }}>
                    <Button
                      variant='tonal'
                      color='secondary'
                      type='reset'
                      onClick={() => {
                        reset()
                        handleClose()
                      }}
                    >
                      {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Cancelar}
                    </Button>
                    <Button variant='tonal' type='submit'>
                      {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Guardar}
                    </Button>
                    <Button variant='tonal' onClick={UploadFile}>
                      {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.publicar}
                    </Button>
                  </Grid>
                </form>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}
