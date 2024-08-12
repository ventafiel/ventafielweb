import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

// import MenuItem from '@mui/material/MenuItem'
import { Avatar, Box, FormControlLabel, Grid, styled, Switch } from '@mui/material'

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
import { useDropzone } from 'react-dropzone'
import { InsertarCliente } from '@/libs/ShoppingApi/ClientesRequest'

// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { ClientesTypes2 } from '@/types/apps/Shopping/ClientesTypes'

// import type { Secuencia } from '@/types/apps/Comprobantes/Secuencias'

type FileProp = {
  name: string
  type: string
  size: number
}

const StyledBox = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '219px', // Ajusta el tamaño según tus necesidades
  height: '219px', // Ajusta el tamaño según tus necesidades
  borderRadius: '50%', // Hace que el área sea circular
  border: '2px  #ccc',
  overflow: 'hidden',
  backgroundColor: '#EEEDF0',
  position: 'relative',
  '& input': {
    display: 'none'
  },
  '& img': {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  }
}))

// const formatDate = (date: Date) => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// }

type PropCreate = {
  open: boolean
  onClose: () => void

  // onCloseUpdate: () => void
  data?: ClientesTypes2
  type: number
}

const DialogCrearCliente = ({ open, onClose, type, data }: PropCreate) => {
  const params = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // console.log('La data es:', data)

  const [value, setValue] = useState<ClientesTypes2>([] as any)

  useEffect(() => {
    const initialgeneralData: ClientesTypes2 = {
      Id: data?.Id || 0,
      EmpresaId: valor.empresaId,
      Nombre: data?.Nombre || '',
      Correo: data?.Correo || '',
      Password: data?.Password || '',
      Tarjetaid: data?.Tarjetaid || 0,
      IsEnable: data?.IsEnable || false,
      confirmPassword: data?.Password || ''
    }

    console.log('Data:', data)

    setValue(initialgeneralData)
  }, [data, valor.empresaId])

  const GuardarCliente = async (params: ClientesTypes2) => {
    if (params.Password !== params.confirmPassword) {
      alert('Las contraseñas no coinciden')

      return
    }

    params.EmpresaId = valor.empresaId
    params.Nombre = value.Nombre
    params.Correo = value.Correo
    params.Password = value.Password
    params.Tarjetaid = value.Tarjetaid
    params.IsEnable = value.IsEnable
    await InsertarCliente(params)

    // console.log(response)
  }

  const [validacion, setValidacion] = useState(false)

  const Title = type === 1 ? 'Editar Cliente' : 'Crear Cliente'

  const handleClose = () => {
    setValidacion(false)
    onClose()
    console.log(validacion)
  }

  const [files, setFiles] = useState<File[]>([])

  // Hooks
  const { getRootProps, getInputProps } = useDropzone({
    multiple: false,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
    }
  })

  const img = files.map((file: FileProp) => (
    <img key={file.name} alt={file.name} className='single-file-image' src={URL.createObjectURL(file as any)} />
  ))

  return (
    <>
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
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <StyledBox {...getRootProps({ className: 'dropzone' })}>
                  <input {...getInputProps()} />
                  {files.length ? (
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
              </Grid>
              <Grid item xs={12} md={8}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography>Nombre</Typography>
                    <CustomTextField
                      value={value?.Nombre}
                      onChange={e => setValue({ ...value, Nombre: e.target.value })}
                      placeholder=''
                      className='is-[150px]'
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography>Correo Electronico</Typography>
                    <CustomTextField
                      value={value?.Correo}
                      onChange={e => setValue({ ...value, Correo: e.target.value })}
                      placeholder=''
                      className='is-[150px]'
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography>Contraseña</Typography>
                    <CustomTextField
                      value={value?.Password}
                      onChange={e => setValue({ ...value, Password: e.target.value })}
                      placeholder=''
                      className='is-[150px]'
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography>Repetir Contraseña</Typography>
                    <CustomTextField
                      value={value.confirmPassword}
                      onChange={e => setValue({ ...value, confirmPassword: e.target.value })}
                      placeholder=''
                      className='is-[150px]'
                    />
                  </Grid>
                </Grid>
                <FormControlLabel
                  control={
                    <Switch
                      checked={value?.IsEnable}
                      onChange={e => setValue({ ...value, IsEnable: e.target.checked })}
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
                justifyContent='center'
                alignItems='center'
                style={{ marginTop: '15px' }}
              >
                <Grid item xs={12} sm={8} md={6} lg={3.7} marginLeft={'110px'}>
                  <Button onClick={handleClose} variant='tonal' color='secondary'>
                    {TraduccionPages(params)?.Sorteo.PrimosInstaDialog.botonCancelar}
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3.7}>
                  <Button variant='contained' onClick={() => GuardarCliente(value)}>
                    {TraduccionPages(params)?.Sorteo.PrimosInstaDialog.botonGuardar}
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearCliente
