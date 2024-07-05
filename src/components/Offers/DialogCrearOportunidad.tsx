'use client'
import Typography from '@mui/material/Typography'
import { useState, useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'

// import MenuItem from '@mui/material/MenuItem'
import type { Breakpoint } from '@mui/material'
import { Avatar, Grid } from '@mui/material'

// import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'

// import { toast } from 'react-toastify'

// import { useDropzone } from 'react-dropzone'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { PremiosInstaType } from '@/types/apps/Sorteo/PremiosInsta'

// import type { Secuencia } from '@/types/apps/Comprobantes/Secuencias'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  data?: PremiosInstaType
}

// type FileProp = {
//   name: string
//   type: string
//   size: number
// }

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  const [nombre, setNombre] = useState<string>('')
  const [estado, setEstado] = useState<string>('')

  useEffect(() => {
    setNombre(...[String(data ? data.nombre : '')])
    setEstado(...[String(data ? data?.premioid : '')])
  }, [data])

  const [fullWidth] = useState<boolean>(true)
  const [maxWidth] = useState<Breakpoint>('md')

  // const [files, setFiles] = useState<File[]>([])

  const Title = ''

  const handleCloseUpdate = () => {
    console.log()
    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
  }

  // const renderFilePreview = (file: FileProp) => {
  //   if (file.type.startsWith('image')) {
  //     return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
  //   } else {
  //     return <i className='tabler-file-description' />
  //   }
  // }

  // const handleRemoveFile = (file: FileProp) => {
  //   const uploadedFiles = files
  //   const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)

  //   setFiles([...filtered])
  // }

  // const fileList = files.map((file: FileProp) => (
  //   <ListItem key={file.name}>
  //     <div className='file-details'>
  //       <div className='file-preview'>{renderFilePreview(file)}</div>
  //       <div>
  //         <Typography className='file-name'>{file.name}</Typography>
  //         <Typography className='file-size' variant='body2'>
  //           {Math.round(file.size / 100) / 10 > 1000
  //             ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
  //             : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`}
  //         </Typography>
  //       </div>
  //     </div>
  //     <IconButton onClick={() => handleRemoveFile(file)}>
  //       <i className='tabler-x text-xl' />
  //     </IconButton>
  //   </ListItem>
  // ))

  // const { getRootProps, getInputProps } = useDropzone({
  //   maxFiles: 1,
  //   maxSize: 2000000,
  //   accept: {
  //     'image/*': ['.png', '.jpg', '.jpeg', '.gif']
  //   },
  //   onDrop: (acceptedFiles: File[]) => {
  //     setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
  //   },
  //   onDropRejected: () => {
  //     toast.error('You can only upload 2 files & maximum size of 2 MB.', {
  //       autoClose: 3000
  //     })
  //   }
  // })

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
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
          <CardContent>
            <Grid container spacing={2} display='flex' justifyContent='center' alignItems='center' marginLeft={'20px'}>
              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Nombre Oferta</Typography>
                <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} className='is-[300px]' />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Categoria</Typography>
                <CustomTextField select value={estado} onChange={e => setEstado(e.target.value)} className='is-[300px]'>
                  <MenuItem value='0'>Navidad</MenuItem>
                  <MenuItem value='1'>Dia de las madre</MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={8} md={12} lg={12}>
                <Typography>Descipcion</Typography>
                <CustomTextField
                  rows={4}
                  multiline
                  defaultValue='Default Value'
                  id='textarea-outlined-static'
                  className='is-[700px]'
                />
              </Grid>

              <Grid container spacing={0} display='flex' justifyContent='center' alignItems='center' marginTop={'20px'}>
                <Grid container spacing={5} xs={12} sm={8} md={6} lg={8}>
                  <Grid item xs={12} sm={8} md={6} lg={4}>
                    <Typography>Precio de Lista</Typography>
                    <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} className='is-[220px]' />
                  </Grid>

                  <Grid item xs={12} sm={8} md={6} lg={4} marginLeft={'50px'}>
                    <Typography>Precio de Oferta</Typography>
                    <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} className='is-[220px]' />
                  </Grid>

                  <Grid item xs={12} sm={8} md={6} lg={4}>
                    <Typography>Fecha Inicio</Typography>
                    <CustomTextField
                      type='date'
                      value={nombre}
                      onChange={e => setNombre(e.target.value)}
                      className='is-[220px]'
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={6} lg={4} marginLeft={'50px'}>
                    <Typography>Fecha Fin</Typography>
                    <CustomTextField
                      type='date'
                      value={nombre}
                      onChange={e => setNombre(e.target.value)}
                      className='is-[220px]'
                    />
                  </Grid>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={4}
                  display='flex'
                  flexDirection='column'
                  justifyContent='center'
                  alignContent='center'
                  textAlign='center'
                  alignItems='center'
                  marginTop={'20px'}
                >
                  {/* <div {...getRootProps({ className: 'dropzone' })} className='flex items-center'>
                    <input {...getInputProps()} />
                    <Avatar variant='rounded' className='bs-12 is-12 mbe-9 mr-4'>
                      <i className='tabler-camera-plus' />
                    </Avatar>
                    <div>
                      <Typography variant='h4' className='mbe-2.5'>
                        Imagen, Video o Link de video de Youtube
                      </Typography>
                    </div>
                  </div> */}
                  {/* Hellos */}
                  {/* {files.length ? (
                    <>
                      <List>{fileList}</List>
                    </>
                  ) : null} */}
                  <Avatar variant='rounded' className='bs-12 is-12 mbe-9 mr-4'>
                    <i className='tabler-camera-plus' />
                  </Avatar>
                  <div>
                    <Typography variant='h4' style={{ fontSize: '15px' }}>
                      Imagen, Video o Link de video de Youtube
                    </Typography>
                    <Button variant='tonal' color='primary'>
                      Cancelar
                    </Button>
                  </div>
                </Grid>
              </Grid>

              <Grid
                item
                container
                spacing={1}
                display='flex'
                justifyContent='center'
                alignItems='center'
                alignContent='space-evenly'
                marginTop={'20px'}
              >
                <Grid item xs={12} sm={8} md={6} lg={2}>
                  <Button onClick={handleCloseUpdate} variant='tonal'>
                    Guardar
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3}>
                  <Button onClick={handleCloseUpdate} variant='tonal'>
                    Buscar Oferta
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={2}>
                  <Button onClick={handleClose} variant='tonal' color='secondary'>
                    Cancelar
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

export default DialogCrearOportunidad
