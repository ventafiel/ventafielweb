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
  Avatar
} from '@mui/material'
import classnames from 'classnames'
import { useEffect, useState } from 'react'

import { TraduccionPages } from '@/utils/TraduccionPages'
import CustomTextField from '@core/components/mui/TextField'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import InputAdornment from '@mui/material/InputAdornment'
import { useForm, Controller } from 'react-hook-form'
import { InsertUsuarioTerminale, ModificarUsuarioTerminal } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import Alert from '@mui/material/Alert'

type Prop = {
  open: boolean
  onClose: () => void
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

export default function DialogCreaNewUserTerminal({ open, onClose, params, datos }: Prop) {
  let pass = false

  console.log(datos)
  const Values = JSON.parse(localStorage.getItem('Values')!)

  if (datos.usuarioId > 0) {
    pass = false
  } else {
    pass = true
  }

  const [isPasswordShown, setIsPasswordShown] = useState(false)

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

  const handleClose = () => {
    onClose()
    reset()
    reset(Data)
    reset(datos)
  }

  const [image, setImage] = useState<string | null>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {
      const reader = new FileReader()

      reader.onload = e => {
        setImage(e.target?.result as string)
      }

      reader.readAsDataURL(file)
    }
  }

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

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

  const onSubmit = () => {
    if (pass) {
      InsertUsuarioTerminale(getValues(), Values.rnc).then(resp => {
        setAlert({ message: resp, severity: 'success' })
        handleClose()
      })
    } else {
      ModificarUsuarioTerminal(getValues(), Values.rnc).then(resp => {
        setAlert({ message: resp, severity: 'success' })
        handleClose()
      })
    }
  }

  useEffect(() => {
    if (Array.isArray(datos) && datos.length === 0) {
      setData(initialgenearlData)
      reset(Data)
    } else {
      reset(datos)
      setData(datos)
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
        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={2}>
              <Grid
                item
                xs={12}
                md={2}
                sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 30 }}
              >
                <label htmlFor='upload-photo'>
                  <input
                    style={{ display: 'none' }}
                    id='upload-photo'
                    name='upload-photo'
                    type='file'
                    accept='image/*'
                    onChange={handleFileChange}
                  />
                  <IconButton component='span' sx={{ marginRight: 10 }}>
                    <Avatar variant='circular' sx={{ width: 150, height: 150 }}>
                      {image ? (
                        <img
                          src={image}
                          alt='Uploaded'
                          style={{ width: '100%', height: '100%', borderRadius: '50%' }}
                        />
                      ) : (
                        <i className={classnames('tabler-camera-plus', `text-[50px]`)} />
                      )}
                    </Avatar>
                  </IconButton>
                </label>
              </Grid>
              <Grid item xs={12} md={10}>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <CustomTextField label='Código' fullWidth value={Data.usuarioId} disabled />
                    </Grid>
                    <Grid item xs={12} sm={4}>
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
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position='end'>
                                    <IconButton
                                      edge='end'
                                      onClick={handleClickShowPassword}
                                      onMouseDown={e => e.preventDefault()}
                                    >
                                      <i className={isPasswordShown ? 'tabler-eye-off' : 'tabler-eye'} />
                                    </IconButton>
                                  </InputAdornment>
                                )
                              }}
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
                          />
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
                      <Controller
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
                      />
                    </Grid>
                  </Grid>
                  <br />
                  <br />
                  <br />
                  <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3, marginRight: 50 }}>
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
