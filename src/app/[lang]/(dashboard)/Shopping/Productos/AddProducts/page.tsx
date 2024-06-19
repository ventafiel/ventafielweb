'use client'
import { useState } from 'react'

import InfoProductsCard from '@/components/E-Commerce/InfoProductsCard'
import { Button, Card, CardContent, CardHeader, Grid, InputLabel, Switch } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'

// Third-party Imports
import { useDropzone } from 'react-dropzone'

type FileProp = {
  name: string
  type: string
  size: number
}

function AddProductos() {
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
    <div>
      {' '}
      <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
        <h1>Añadir Nuevo Producto</h1>

        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          <Button>Descartar</Button>
          <Button>Guardar Producto</Button>
          <Button>Publicar Producto</Button>
        </div>
      </div>
      <p>Orders placed across your stores</p>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={9}>
          <InfoProductsCard></InfoProductsCard>
        </Grid>
        <Grid item xs={12} sm={4} md={2} lg={3}>
          <Card>
            <CardHeader title='Pricing'></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      Precio Base
                    </InputLabel>
                    <CustomTextField className='is-[260px]' placeholder='Price' />
                  </div>
                </div>
              </Grid>
              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      Precio Con Descuento
                    </InputLabel>
                    <CustomTextField className='is-[260px]' placeholder='Discaunted Price' />
                  </div>
                </div>
              </Grid>
              <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                <div className='flex flex-col gap-4'>
                  <FormControlLabel control={<Checkbox color='primary' />} label='Charge tax on this product' />
                </div>
              </div>
              <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'></div>
                  <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                    <Grid container spacing={6}>
                      <Grid item xs={12} sm={4} md={2} lg={5}>
                        <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                          In Stock
                        </InputLabel>
                      </Grid>
                      <Grid item xs={12} sm={8} md={6} lg={7}>
                        <Switch></Switch>
                      </Grid>
                    </Grid>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={9}>
          <Card>
            <CardHeader title='Imagen del Producto'></CardHeader>
            <CardContent>
              <Box {...getRootProps({ className: 'dropzone' })} {...(files.length && { sx: { height: '250px' } })}>
                <input {...getInputProps()} />
                {files.length ? (
                  img
                ) : (
                  <div className='flex items-center flex-col'>
                    <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                      <i className='tabler-upload' />
                    </Avatar>
                    <Typography variant='h4' className='mbe-2.5'>
                      Drop files here or click to upload.
                    </Typography>
                    <Typography>
                      Drop files here or click{' '}
                      <a href='/' onClick={e => e.preventDefault()} className='text-textPrimary no-underline'>
                        browse
                      </a>{' '}
                      thorough your machine
                    </Typography>
                  </div>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={9}>
          <Card>
            <CardHeader title='Variantes'></CardHeader>
            <CardContent>
              <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                <CustomTextField
                  className='is-[200px]'
                  placeholder='SKU'
                  SelectProps={{ displayEmpty: true }}
                  select
                ></CustomTextField>
                <CustomTextField className='is-[400px]' placeholder='SKU' />
              </div>
              <Button>Add more</Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={9}>
          <Card>
            <CardHeader title='Inventory'></CardHeader>
            <CardContent></CardContent>
          </Card>
        </Grid>
      </Grid>
    </div>
  )
}

export default AddProductos
