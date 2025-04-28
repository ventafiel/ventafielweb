import { useEffect, useState } from 'react'
import {
  Button,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Switch,
  Box,
  Typography,
  IconButton,
  Avatar
} from '@mui/material'
import classnames from 'classnames'
import { useDropzone } from 'react-dropzone'
import { makeStyles } from '@mui/styles'
import DialogCloseButton from '@/components/utils/DialogCloseButton'
import { CreateUserByCliente, CreateUsuario, UpdateUsuario } from '@/libs/MiEmpresaApi/UserList'
import { TraduccionPages } from '@/utils/TraduccionPages'
import FormControlLabel from '@mui/material/FormControlLabel'
import Alert from '@mui/material/Alert'
import { useTour } from '@reactour/tour'

type Prop = {
  open: boolean
  onClose: () => void
  Filtros: any
  params: any
  Refrescardata: () => void
  isCliente?: boolean
}

type User = {
  Photo?: string
  nombre?: string
  clave?: string
  correo?: string
  foto?: string
  Rol?: number
  siteadmin?: boolean
  Acceso?: boolean
}

// type AddGeneralsDatainfoEmpresa = {
//   data?: User
// }

type Filtro = {
  Roles?: { rolid?: number; nombre?: string }[]
  User?: { nombre?: string; correo?: string; usuarioid?: number; foto?: string; siteadmin?: string }[]
}

export default function CreateUser({ open, onClose, Filtros, params, Refrescardata, isCliente = false }: Prop) {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 22) {
      setCurrentStep(22)
    }
  })

  console.log(Filtros)
  const valueslocal = JSON.parse(localStorage.getItem('Values')!)

  const [dataFiltro, setDataFiltro] = useState<Filtro>(Filtros)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  console.log(dataFiltro, 'estes es la data tuya')
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (dataFiltro.User && dataFiltro.User.length > 0) {
      const isAdmin = dataFiltro.User.some(user => (user.siteadmin === 'Si' ? true : false))

      setChecked(isAdmin)
    }
  }, [dataFiltro])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const initialData: User = {
    Photo: '',
    nombre: '',
    clave: '',
    correo: '',
    Rol: 0,
    siteadmin: false,
    Acceso: false
  }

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

  const [Data, SetData] = useState<User>(initialData)
  const [image, setImage] = useState<string | null>(null)
  let foto = dataFiltro.User?.map(x => x.foto)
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

  useEffect(() => {
    setDataFiltro(Filtros)
  }, [Filtros])

  useEffect(() => {
    if (dataFiltro.User && dataFiltro.User.length > 0) {
      const user = dataFiltro.User[0]

      SetData({
        ...Data,
        nombre: user.nombre || '',
        correo: user.correo || ''
      })
    }
  }, [dataFiltro])

  const handleClose = () => {
    onClose()

    const initialData: User = {
      Photo: '',
      nombre: '',
      clave: '',
      correo: '',
      Rol: 0,
      siteadmin: false,
      Acceso: false
    }

    setCurrentStep(24)
    SetData(initialData)
  }

  const validate = () => {
    const newErrors: { [key: string]: string } = {}

    if (!Data.Rol) newErrors.Rol = 'El rol es requerido'

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const [confirmPassword, setConfirmPassword] = useState('')

  const validatePasswords = () => {
    if (Data.clave !== confirmPassword) {
      setErrors(prevErrors => ({
        ...prevErrors,
        confirmPassword: 'Las contraseñas no coinciden.'
      }))

      return false
    } else {
      setErrors(prevErrors => ({
        ...prevErrors,
        confirmPassword: ''
      }))

      return true
    }
  }

  const handleCreate = async () => {
    UploadFile()

    setTimeout(() => {
      const params = {
        usuarioid: 0,
        empresaid: valueslocal.empresaId,
        nombre: String(Data.nombre),
        correo: String(Data.correo),
        password: String(Data.clave),
        rol: Number(Data.Rol),
        tipo: 'p',
        hereda: 'N',
        foto: String(foto),
        admin: checked == true ? 'S' : 'N'
      }

      if (dataFiltro.User != null) {
        console.log(params)

        params.usuarioid = Number(dataFiltro.User?.map(x => x.usuarioid))
        UpdateUsuario(params)
          .then(() => {
            setAlert({ message: 'Usuario Actualizado Correctamente', severity: 'success' })

            Refrescardata()
          })
          .catch(error => {
            setAlert({ message: error, severity: 'success' })
          })
      } else {
        if (!validate()) return
        if (!validatePasswords()) return
        (isCliente) ?
          CreateUserByCliente({
            usuarioid: 0,
            clienteid: valueslocal.clienteId,
            nombre: String(Data.nombre),
            correo: String(Data.correo),
            password: String(Data.clave),
            rol: Number(Data.Rol),
            tipo: 'p',
            hereda: 'N',
            foto: String(foto),
            admin: checked == true ? 'S' : 'N'
          })
            .then(() => {
              setAlert({ message: 'Usuario Creado Correctamente', severity: 'success' })

              Refrescardata()
            })
            .catch(error => {
              setAlert({ message: error, severity: 'success' })
            })
          :
          CreateUsuario(params)
          .then(message => { 
            if (String(message).includes("correctamente")) {
              setAlert({ message: message, severity: 'success' });
              Refrescardata();
            } else {
              setAlert({ message: message, severity: 'error' });
            }
          })
          .catch(error => {
            const mensaje = error.message || 'Ocurrió un error inesperado al conectar con el servidor.';
            
            setAlert({ message: mensaje, severity: 'error' });
          });
      }

      handleClose()
    }, 1000)

    // location.reload()
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  const [checkedClientes, setCheckedClientes] = useState(false)

  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    setChecked(event.target.checked)
  }

  const handleChangeCheckCliente = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCheckedClientes(event.target.checked)
  }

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

  const UploadFile = async () => {
    if (files.length > 0 && files.length === 1) {
      const file = files[0]

      console.log('Selected file:', file)

      const formulario = new FormData()

      formulario.append('file', file)

      try {
        const resp = await fetch('/api/Empresa', {
          body: formulario,
          method: 'POST'
        })

        if (!resp.ok) {
          throw new Error(`HTTP error! Status: ${resp.status}`)
        }

        const res = await resp.json()

        console.log('API response:', res)

        const { url } = res

        if (url) {
          // setfoto(url)
          foto = url
        } else {
          console.error('URL not found in the response')
        }
      } catch (error) {
        console.error('Error uploading file:', error)
      }
    } else {
      console.log('No file selected or multiple files selected')
    }
  }

  let titulo = ''

  if (dataFiltro.User != null) {
    titulo = TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Actualizar
  } else {
    titulo = TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CrearUsuario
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
        maxWidth='md'
        fullWidth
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
                <div {...getRootProps()} style={{ display: 'inline-block' }} className='step-23'>
                  <input {...getInputProps()} />
                  <IconButton component='span' sx={{ marginRight: 10 }}>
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
              <Grid item xs={12} md={10} className='step-24'>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                    <TextField
                      label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Nombre}
                      value={Data.nombre}
                      onChange={x => {
                        SetData({ ...Data, nombre: x.target.value })
                      }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                    <TextField
                      type='email'
                      label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                      value={Data.correo}
                      onChange={x => {
                        SetData({ ...Data, correo: x.target.value })
                      }}
                      fullWidth
                    />
                  </Grid>
                  {/* {(dataFiltro.User != null)} */}

                  {dataFiltro.User != null ? (
                    <>

                    </>

                  ) : (
                    <>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                          <TextField
                            disabled={dataFiltro.User != null}
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Contraseña}
                            value={Data.clave}
                            type='password'
                            onChange={x => {
                              SetData({ ...Data, clave: x.target.value })
                            }}
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                          <TextField
                            label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.RepetirContraseña}
                            type='password'
                            disabled={dataFiltro.User != null}
                            value={confirmPassword}
                            onChange={x => setConfirmPassword(x.target.value)}
                            fullWidth
                            error={Boolean(errors.confirmPassword)}
                            helperText={errors.confirmPassword}
                          />
                        </Grid>
                      </Grid>
                    </>

                  )}


                  <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                    <TextField
                      select
                      label={'Rol'}
                      disabled={dataFiltro.User != null}
                      onChange={x => {
                        SetData({ ...Data, Rol: Number(x.target.value) })
                      }}
                      error={Boolean(errors.Rol)}
                      helperText={errors.Rol}
                      fullWidth
                    >
                      {dataFiltro.Roles?.map(x => (
                        <MenuItem value={x.rolid} key={x.rolid}>
                          {x.nombre}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
                    <Grid item>
                      <Box display='flex' alignItems='center' justifyContent='space-between' width='200px'>
                        <Typography>Usuario</Typography>
                        <FormControlLabel
                          control={<Switch checked={checked} onChange={handleChangeCheck} />}
                          label=''
                          labelPlacement='start'
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            marginLeft: 1,
                            marginRight: 1
                          }}
                        />
                        <Typography>Administrador</Typography>
                      </Box>
                    </Grid>
                    <Grid item>
                      <Box display='flex' alignItems='center' justifyContent='space-between' width='100%'>
                        <FormControlLabel
                          control={<Switch checked={checkedClientes} onChange={handleChangeCheckCliente} />}
                          label=''
                          labelPlacement='start'
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            marginLeft: 1,
                            marginRight: 1
                          }}
                        />
                        <Typography flex='1' style={{ marginLeft: '1rem' }}>
                          {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.OtorgaAcceso}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                  <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
                    <Grid item>
                      <Button size='large' variant='contained' color='inherit' onClick={handleClose}>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Cancelar}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button size='large' variant='contained' color='primary' onClick={handleCreate}>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Guardar}
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}
