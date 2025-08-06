import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

// import MenuItem from '@mui/material/MenuItem'
import { Alert, FormControlLabel, Grid, MenuItem, Switch } from '@mui/material'

// import {  Avatar, Box,  styled} from '@mui/material'

// import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

// import { useDropzone } from 'react-dropzone'

import { EditarCliente, InsertarCliente } from '@/libs/ShoppingApi/ClientesRequest'

// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { ClientesTypes, CountryMap } from '@/types/apps/Shopping/ClientesTypes'
import { useTour } from '@reactour/tour'
import { getAllCountries, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'

// import type { Secuencia } from '@/types/apps/Comprobantes/Secuencias'

// type Country = {
//   countryId?: number
//   country?: string
//   countryCode?: string
// }

// type FileProp = {
//   name: string
//   type: string
//   size: number
// }

// const StyledBox = styled(Box)(() => ({
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'center',
//   width: '219px', // Ajusta el tamaño según tus necesidades
//   height: '219px', // Ajusta el tamaño según tus necesidades
//   borderRadius: '50%', // Hace que el área sea circular
//   border: '2px  #ccc',
//   overflow: 'hidden',
//   backgroundColor: '#EEEDF0',
//   position: 'relative',
//   '& input': {
//     display: 'none'
//   },
//   '& img': {
//     width: '100%',
//     height: '100%',
//     objectFit: 'cover'
//   }
// }))

// const formatDate = (date: Date) => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// }

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  data?: ClientesTypes
  type: number
}

const DialogCrearCliente = ({ open, onClose, onCloseUpdate, type, data }: PropCreate) => {
  // TOUR

  const { setCurrentStep, currentStep } = useTour()

  console.log(currentStep)

  useEffect(() => {
    if (open && currentStep < 9 && type == 0) {
      setCurrentStep(9)
    }

    if (open && currentStep < 13 && type == 1) {
      console.log('editar')
      setCurrentStep(13)
    }
  }, [open])

  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const [pais, setPais] = useState<number>(68)
  const [pais, setPais] = useState<CountryMap>([] as CountryMap)
  const [estadoOptions, setEstadoOptions] = useState<any[]>([])

  useEffect(() => {
    // Función para obtener todos los países
    const fetchCountries = async () => {
      try {
        const countries: any = await getAllCountries()

        setPais(countries as CountryMap) // Almacena los países en el estado
        getAllStates(data?.pais).then(resp => setEstadoOptions(resp))
      } catch (error) {
        console.error('Error fetching countries:', error)
      }
    }

    fetchCountries()
    console.log(estadoOptions, 'Estadonvvlemlcnekvn')
  }, [data])

  const handleCountryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedPais = Number(event.target.value)

    getAllStates(event.target.value).then(resp => setEstadoOptions(resp))
    setValue({ ...value, pais: selectedPais })
  }

  const initialgeneralData: ClientesTypes = {
    idProfile: data?.idProfile ?? 0,
    empresaId: valor.empresaId,
    nombre: data?.nombre || '',
    apellido: data?.apellido || '',
    correo: data?.correo || '',
    contraseña: data?.contraseña || '',

    isEnable: data?.isEnable || false,
    confirmPassword: data?.contraseña || '',
    imageUrl: data?.imageUrl || '',
    direccion: data?.direccion || '',
    telefono: data?.telefono || '',
    cedula: data?.cedula || '',
    acciones: '',
    pais: data?.pais || 0,
    estado: data?.estado ?? 0
  }

  const [value, setValue] = useState<ClientesTypes>(initialgeneralData)

  // const [originalImageUrl, setOriginalImageUrl] = useState<string | undefined>(data?.imageUrl)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    setValue(initialgeneralData)

    // setOriginalImageUrl(data?.imageUrl)
    // console.log('Data:', data?.correo)
  }, [data])

  const randomString = (length = 10) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()'
    let password = ''

    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    return password
  }

  const GuardarCliente = async (params: ClientesTypes) => {
    if (params.contraseña !== params.confirmPassword) {
      setAlert({ severity: 'error', message: 'Las contraseñas no coinciden' })

      setTimeout(() => {
        setAlert(null)
      }, 10000)

      return
    }

    params.empresaId = valor.empresaId
    params.nombre = value.nombre
    params.apellido = value.apellido
    params.direccion = value.direccion
    params.correo = value.correo
    params.contraseña = randomString()
    params.telefono = value.telefono
    params.cedula = value.cedula
    params.isEnable = value.isEnable
    params.pais = value.pais
    params.estado = value.estado

    // params.imageUrl = files.length > 0 ? await UploadFile() : originalImageUrl

    try {
      if (params.idProfile > 0) {
        await EditarCliente({ ...params, usuarioid: valor.usuarioid }).then((rep) => {
          setAlert({ severity: 'success', message: (rep) })

        }

        ).catch((error) => {

          setAlert({ severity: 'error', message: String(error) })

        })
      } else {
        await InsertarCliente(params).then((rep) => {

          setAlert({ severity: 'success', message: String(rep) })

        }).catch((error) => {

          setAlert({ severity: 'error', message: String(error) })

        })
      }

      onCloseUpdate()
    } catch (error) {

      console.error('Error al guardar el cliente:', error)

    }

    setTimeout(() => {
      setAlert(null)
    }, 10000)

    // location.reload()
  }

  //const [validacion, setValidacion] = useState(false)

  const Title =
    type === 1
      ? TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.EditarCliente
      : TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.CrearCliente

  const handleClose = () => {
    //setValidacion(false)

    onClose()

    if (type == 0) {
      setCurrentStep(11)
    }

    if (type == 1) {
      setCurrentStep(14)
    }

    //console.log(validacion)
  }

  // const [files, setFiles] = useState<File[]>([])

  // const UploadFile = async () => {
  //   if (files.length > 0 && files.length == 1) {
  //     const file = files[0]

  //     const formulario = new FormData()

  //     formulario.append('file', file)

  //     const resp = await fetch('/api/Empresa', {
  //       body: formulario,
  //       method: 'POST'
  //     })

  //     console.log('RESPUESTA', resp)

  //     const res = await resp.json()

  //     if (type == 0) {
  //       setCurrentStep(11)
  //     }

  //     if (type == 1) {
  //       setCurrentStep(14)
  //     }

  //     const { url } = res

  //     console.log('url', url)

  //     return url
  //   }
  // }

  // Hooks
  // const { getRootProps, getInputProps } = useDropzone({
  //   multiple: false,
  //   accept: {
  //     'image/*': ['.png', '.jpg', '.jpeg', '.gif']
  //   },
  //   onDrop: (acceptedFiles: File[]) => {
  //     setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
  //   }
  // })

  // const img = files.map((file: FileProp) => (
  //   <img key={file.name} alt={file.name} className='single-file-image' src={URL.createObjectURL(file as any)} />
  // ))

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
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        PaperProps={{
          style: {
            width: '800px',
            maxWidth: '90vw'
          }
        }}
      >
        <div className={type == 0 ? 'step-11' : type == 1 ? 'step-14' : ''}>
          <DialogTitle
            id='customized-dialog-title'
            sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
          >
            <Typography variant='h3' component='span'>
              {Title}
            </Typography>
            <DialogCloseButton
              onClick={handleClose}
              disableRipple
              sx={{ position: 'absolute', top: '8px', right: '8px' }}
            >
              <i className='tabler-x' />
            </DialogCloseButton>
          </DialogTitle>

          <DialogContent>
            <CardContent className='flex flex-col md:flex-row gap-6'>
              <Grid container spacing={1}>
                {/* <Grid item xs={12} md={4}>
                  <StyledBox {...getRootProps({ className: 'dropzone' })}>
                    <input {...getInputProps()} />
                    {value.imageUrl ? (
                      <img src={String(value.imageUrl)} alt='Uploaded' />
                    ) : files.length ? (
                      img
                    ) : (
                      <div className='flex items-center flex-col'>
                        <br />
                        <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                          <i className='tabler-camera-plus' />
                        </Avatar>
                      </div>
                    )}
                  </StyledBox>
                </Grid> */}
                <Grid item xs={12}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                      <Typography>{TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Nombre}</Typography>
                      <CustomTextField
                        value={value?.nombre || ''}
                        onChange={e => setValue({ ...value, nombre: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography>Apellido</Typography>
                      <CustomTextField
                        value={value.apellido}
                        onChange={e => setValue({ ...value, apellido: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Typography>Cedula</Typography>
                      <CustomTextField
                        value={value.cedula}
                        onChange={e => setValue({ ...value, cedula: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography>{TraduccionPages(params)?.Compras.ComprasSubMenu.Clientes.Correo}</Typography>
                      <CustomTextField
                        value={value?.correo}
                        onChange={e => setValue({ ...value, correo: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography>Telefono</Typography>
                      <CustomTextField
                        value={value.telefono}
                        onChange={e => setValue({ ...value, telefono: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Typography>Pais</Typography>
                      <CustomTextField
                        select
                        value={value.pais ?? 0}
                        onChange={handleCountryChange}
                        placeholder=''
                        fullWidth
                      >
                        {pais.map(option => (
                          <MenuItem key={option.countryId} value={option.countryId}>
                            {option.country}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography>Estado/Provincia</Typography>
                      <CustomTextField
                        select
                        value={value.estado ?? 0}
                        onChange={e => setValue({ ...value, estado: Number(e.target.value) })}
                        placeholder=''
                        fullWidth
                      >
                        {estadoOptions?.map(option => (
                          <MenuItem key={option.regionId} value={option.regionId}>
                            {option.region}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography>Direccion</Typography>
                      <CustomTextField
                        value={value.direccion}
                        onChange={e => setValue({ ...value, direccion: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                  </Grid>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={value?.isEnable}
                        onChange={e => setValue({ ...value, isEnable: e.target.checked })}
                      />
                    }
                    label='Habilitar'
                    style={{ marginTop: '10px' }}
                  />
                </Grid>
                <Grid
                  item
                  container
                  spacing={2}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                    <Grid item xs={12}>
                      <Button onClick={handleClose} variant='tonal' color='secondary'>
                        {TraduccionPages(params)?.Sorteo.PrimosInstaDialog.botonCancelar}
                      </Button>
                    </Grid>
                    <Grid item xs={12}>
                      <Button variant='contained' onClick={async () => await GuardarCliente(value)}>
                        {TraduccionPages(params)?.Sorteo.PrimosInstaDialog.botonGuardar}
                      </Button>
                    </Grid>
                  </div>
                </Grid>
              </Grid>
            </CardContent>
          </DialogContent>
        </div>
      </Dialog>
    </>
  )
}

export default DialogCrearCliente
