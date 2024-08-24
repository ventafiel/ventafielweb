'use client'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import { Avatar, Box, Checkbox, Divider, FormControlLabel, Grid, MenuItem, styled } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useDropzone } from 'react-dropzone'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  data?: CustomerType
}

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

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, data }: PropCreate) => {
  const handleCloseUpdate = async () => {
    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
  }

  const [files, setFiles] = useState<File[]>([])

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
        sx={{
          '& .MuiDialog-paper': {
            overflow: 'visible',
            width: '85%', // Cambia este valor para ajustar el ancho
            maxWidth: 'none', // Evita que el ancho esté limitado
            maxHeight: 'none'
          }
        }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            Informacion del Cliente
          </Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '5px', right: '5px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent>
            <Grid container spacing={4}>
              <Grid
                item
                xs={3}
                style={{
                  display: 'flex',
                  justifyContent: 'center', // Centra horizontalmente (opcional)
                  alignItems: 'center' // Centra verticalmente // Ajusta la altura del contenedor
                }}
              >
                <StyledBox {...getRootProps({ className: 'dropzone' })}>
                  <input {...getInputProps()} />
                  {data ? (
                    <img src={String(data)} alt='Uploaded' />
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
              </Grid>
              <Grid item xs={9}>
                <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
                  <Grid item xs={12}>
                    <div className='pb-5'>
                      <Typography>Informacion de Cliente</Typography>
                    </div>
                    <Divider className='mb-3' />
                  </Grid>
                  <Grid item xs={12} sm={4} md={3} lg={3}>
                    <Typography>Nombre</Typography>
                    <CustomTextField name='nombre' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Correo Electrónico</Typography>
                    <CustomTextField name='correo' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Telefono</Typography>
                    <CustomTextField name='telefono' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>RNC</Typography>
                    <CustomTextField name='rnc' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>País</Typography>
                    <CustomTextField select name='pais' value='' fullWidth>
                      <MenuItem value={1}>United States</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Estado</Typography>
                    <CustomTextField name='estado' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Ciudad</Typography>
                    <CustomTextField name='ciudad' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Tipo</Typography>
                    <CustomTextField select name='tipo' value='' fullWidth>
                      <MenuItem value={1}>Ferreteria</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <Typography>Plan</Typography>
                    <CustomTextField select name='tipo' value='' fullWidth>
                      <MenuItem value={1}>Gran Empresa</MenuItem>
                    </CustomTextField>
                  </Grid>
                </Grid>

                <Grid
                  container
                  spacing={3}
                  display='flex'
                  justifyContent='center'
                  alignItems='center'
                  className='mt-10'
                >
                  <Grid item xs={12}>
                    <div className='pb-5'>
                      <Typography>Vendedor</Typography>
                    </div>
                    <Divider className='mb-3' />
                  </Grid>
                  <Grid item xs={12} sm={4} md={4} lg={4}>
                    <Typography>Nombre Del vendedor</Typography>
                    <CustomTextField name='nombreVendedor' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Telefono del vendedor</Typography>
                    <CustomTextField name='telefonoVendedor' value='' fullWidth />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Correo Electrónico del vendedor</Typography>
                    <CustomTextField name='correoVendedor' value='' fullWidth />
                  </Grid>
                </Grid>
                <Grid
                  container
                  spacing={3}
                  display='flex'
                  justifyContent='center'
                  alignItems='center'
                  className='mt-10'
                >
                  <Grid item xs={12}>
                    <div className='pb-5'>
                      <Typography>Productos</Typography>
                    </div>
                    <Divider className='mb-3' />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Fidelización' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Giftcard' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Contenido' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='E-commerce' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Sorteo' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Reservación' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Referimientos' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Linea de Credito' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Tickets' control={<Checkbox />} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={3} lg={3}>
                    <FormControlLabel label='Comprobantes' control={<Checkbox />} />
                  </Grid>
                </Grid>
              </Grid>
              <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center' className='mt-6'>
                <Grid item>
                  <Button onClick={handleClose} variant='tonal' color='secondary'>
                    Cancelar
                  </Button>
                </Grid>

                <Grid item>
                  <Button variant='contained' onClick={handleCloseUpdate} className='is-full sm:is-auto'>
                    Guardar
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
