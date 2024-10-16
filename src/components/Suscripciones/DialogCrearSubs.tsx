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


// import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import type { ClientesTypes, CountryMap } from '@/types/apps/Shopping/ClientesTypes'
import { useTour } from '@reactour/tour'
import { CrearType } from '@/types/apps/Suscripciones/SuscripcionesType'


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
  // onCloseUpdate: () => void
  data?: ClientesTypes
  type: number
}

const DialogCrearSubs = ({ open, onClose, type, data }: PropCreate) => {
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


  const [value, setValue] = useState<CrearType>()
  // const [originalImageUrl, setOriginalImageUrl] = useState<string | undefined>(data?.imageUrl)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )



  //const [validacion, setValidacion] = useState(false)

  const Title =
    type === 1
      ? `Editar Suscripcion`
      : `Crear Suscripcion`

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
        style={{ overflow: 'auto' }}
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
                <Grid item xs={12}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography>Nombre</Typography>
                      <CustomTextField
                        //value={value?.nombre || ''}
                        //onChange={e => setValue({ ...value, nombre: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography>Tipo de pago</Typography>
                      <CustomTextField
                        select
                        // value={value.apellido}
                        // onChange={e => setValue({ ...value, apellido: e.target.value })}
                        placeholder=''
                        fullWidth>
                        <MenuItem>Mensual</MenuItem>
                      </CustomTextField>

                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography>Precio</Typography>
                      <CustomTextField
                        // value={value.cedula}
                        // onChange={e => setValue({ ...value, cedula: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography>Cantidad Maxima de Suscripciones</Typography>
                      <CustomTextField
                        // value={value?.correo}
                        // onChange={e => setValue({ ...value, correo: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography>Descripcion</Typography>
                      <CustomTextField
                        multiline
                        rows={8}
                        // value={value.telefono}
                        // onChange={e => setValue({ ...value, telefono: e.target.value })}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Typography>Terminos y Condiciones</Typography>
                      <CustomTextField
                        multiline
                        rows={8}
                        // value={value.pais ?? 0}
                        // onChange={handleCountryChange}
                        placeholder=''
                        fullWidth
                      />
                    </Grid>


                  </Grid>

                </Grid>
                <Grid
                  item
                  container
                  spacing={2}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '10px' }}
                >
                  <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                    <Grid item xs={12}>
                      <Button onClick={handleClose} variant='tonal' color='secondary'>
                        {TraduccionPages(params)?.Sorteo.PrimosInstaDialog.botonCancelar}
                      </Button>
                    </Grid>
                    <Grid item xs={12}>
                      <Button variant='contained' >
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

export default DialogCrearSubs
