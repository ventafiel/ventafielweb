'use client'
import { useState } from 'react'

import InfoProductsCard from '@/components/E-Commerce/InfoProductsCard'
import { Button, Card, CardContent, CardHeader, Grid, InputLabel, Switch } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'

// Third-party Imports

// React Imports

// MUI Imports
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'

// Third-party Imports
import { useDropzone } from 'react-dropzone'

type FileProp = {
  name: string
  type: string
  size: number
}

function AddProductos() {
  const [files, setFiles] = useState<File[]>([])

  // Hooks
  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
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

  const handleRemoveAllFiles = () => {
    setFiles([])
  }

  return (
    <div>
      {' '}
      <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-2'>
        <h1>Añadir Nuevo Producto</h1>

        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          <Button color='secondary' variant='tonal' className='capitalize'>
            Descartar
          </Button>
          <Button variant='tonal' className='capitalize'>
            Guardar Producto
          </Button>
          <Button variant='contained' className='capitalize'>
            Publicar Producto
          </Button>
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
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'></div>
              </div>
              <Grid item xs={12}>
                <div className='flex items-center justify-between'>
                  <InputLabel htmlFor='invoice-edit-client-notes' className='cursor-pointer'>
                    On Stock
                  </InputLabel>
                  <Switch id='invoice-edit-client-notes' />
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={9}>
          <Card className='' style={{ height: '100%' }}>
            <CardHeader title='Imagen del Producto'></CardHeader>
            <CardContent>
              <br />
              <br />
              <br />
              <br />

              <div {...getRootProps({ className: 'dropzone' })}>
                <input {...getInputProps()} />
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
              </div>
              {files.length ? (
                <>
                  <List>{fileList}</List>
                  <div className='buttons'>
                    <Button color='error' variant='outlined' onClick={handleRemoveAllFiles}>
                      Remove All
                    </Button>
                    <Button variant='contained'>Upload Files</Button>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4} md={2} lg={3}>
          <Card>
            <CardHeader title='Pricing'></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      Vendor
                    </InputLabel>
                    <CustomTextField
                      className='is-[270px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                    ></CustomTextField>
                  </div>
                </div>
              </Grid>
              {/* <Grid item xs={12}>
                <div className='flex items-center justify-between'>
                  <InputLabel htmlFor='invoice-edit-client-notes' className='cursor-pointer'>
                    On Stock
                  </InputLabel>
                  <Switch id='invoice-edit-client-notes' />
                </div>
              </Grid> */}
              <Grid item xs={12}>
                <br />
                <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                  Category
                </InputLabel>
              </Grid>
              <Grid item xs={12}>
                <div className='flex justify-between flex-col gap-10 flex-wrap'>
                  <div className='flex items-center justify-between'>
                    <CustomTextField
                      className='is-[200px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                    ></CustomTextField>

                    <Button startIcon={<i className='tabler-plus' />} variant='tonal' className='is-[10px]'></Button>
                  </div>
                </div>
              </Grid>
              <br />

              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      Collection
                    </InputLabel>
                    <CustomTextField
                      className='is-[270px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                    ></CustomTextField>
                  </div>
                </div>
              </Grid>
              <br />

              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                      Status
                    </InputLabel>
                    <CustomTextField
                      className='is-[270px]'
                      placeholder='SKU'
                      SelectProps={{ displayEmpty: true }}
                      select
                    ></CustomTextField>
                  </div>
                </div>
              </Grid>
              <br />

              <Grid item xs={12} sm={8} md={8} lg={6}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-4'>
                    <CustomTextField className='is-[270px]' placeholder='Enter Tags'></CustomTextField>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={9}>
          <Card>
            <CardHeader title='Variantes'></CardHeader>
            <CardContent>
              <Grid item xs={12} sm={6} md={4} lg={9}>
                <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
                  <CustomTextField
                    className='is-[200px]'
                    placeholder='SKU'
                    SelectProps={{ displayEmpty: true }}
                    select
                  ></CustomTextField>
                  <CustomTextField className='is-[400px]' placeholder='SKU' />
                </div>{' '}
              </Grid>
              <br />
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                className='is-full sm:is-auto'
                href='Productos/AddProducts'
              >
                Add Another Option
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </div>
  )
}

export default AddProductos
