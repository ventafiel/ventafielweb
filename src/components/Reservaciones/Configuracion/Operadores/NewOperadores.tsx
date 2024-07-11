'use client'
import { useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import MenuItem from '@mui/material/MenuItem'

import List from '@mui/material/List'
import Avatar from '@mui/material/Avatar'
import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { toast } from 'react-toastify'
import { useDropzone } from 'react-dropzone'
import type { Breakpoint } from '@mui/material/styles'

//import DialogContentText from '@mui/material/DialogContentText'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { Checkbox, Grid } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

type FileProp = {
  name: string
  type: string
  size: number
}

const NewOperadores = () => {
  // States
  const [open, setOpen] = useState<boolean>(false)

  const handleClickOpen = () => setOpen(true)

  const handleClose = () => setOpen(false)
  const [fullWidth] = useState<boolean>(true)
  const [maxWidth] = useState<Breakpoint>('lg')

  const [files, setFiles] = useState<File[]>([])

  const [time, setTime] = useState<Date | null | undefined>(new Date())

  // Hooks
  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
    },
    onDropRejected: () => {
      toast.error(TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.fotoError, {
        autoClose: 3000
      })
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

  return (
    <>
      <Button
        variant='contained'
        startIcon={<i className='tabler-plus' />}
        className='is-full sm:is-auto'
        onClick={handleClickOpen}
      >
        {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.botonCrear}
      </Button>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby='form-dialog-title'
        maxWidth={maxWidth}
        fullWidth={fullWidth}
      >
        <DialogTitle id='form-dialog-title' textAlign='center'>
          {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.botonCrear}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} display='flex' justifyContent='center' alignItems='center'>
              <div {...getRootProps({ className: 'dropzone' })} className='flex items-center'>
                <input {...getInputProps()} />
                <Avatar variant='rounded' className='bs-12 is-12 mbe-9 mr-4'>
                  <i className='tabler-camera-plus' />
                </Avatar>
                <div>
                  <Typography variant='h4' className='mbe-2.5'>
                    {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.subirFoto}
                  </Typography>
                  <Typography>
                    {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.descripcionFoto1}
                  </Typography>
                  <Typography>
                    {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.descripcionFoto2}
                  </Typography>
                </div>
              </div>
              {files.length ? (
                <>
                  <List>{fileList}</List>
                </>
              ) : null}
            </Grid>

            <Grid item xs={12} md={6}>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <CustomTextField
                    required
                    id='nombreOperador'
                    label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.nombreOperador}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='cedula'
                    label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.cedula}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='email'
                    label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.correo}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='whatsapp'
                    label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.whatsapp}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    required
                    id='puesto'
                    label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.puesto}
                    margin='dense'
                    fullWidth
                  />
                </div>
                <div>
                  <CustomTextField
                    select
                    required
                    defaultValue='Activo'
                    label='Disponibilidad'
                    id='disponibilidad'
                    margin='dense'
                    fullWidth
                  >
                    <MenuItem value={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.activo}>
                      {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.activo}
                    </MenuItem>
                    <MenuItem value={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.incativo}>
                      {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.incativo}
                    </MenuItem>
                  </CustomTextField>
                </div>
              </div>
            </Grid>

            <Grid item xs={12} md={12}>
              <Grid container spacing={3} justifyContent='center'>
                <Grid item xs={12} sm={4} md={1.5}>
                  <Checkbox />
                  <label>{TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.lunes}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-lunes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-lunes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={1.5}>
                  <Checkbox />
                  <label>{TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.martes}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-martes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-martes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={1.5}>
                  <Checkbox />
                  <label>{TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.miercoles}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-miercoles'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-miercoles'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={1.5}>
                  <Checkbox />
                  <label>{TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.jueves}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-jueves'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <AppReactDatepicker
                    showTimeSelect
                    className='is-[100px]'
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-jueves'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={1.5}>
                  <Checkbox />
                  <label>{TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.viernes}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-viernes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-viernes'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={1.5}>
                  <Checkbox />
                  <label>{TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.sabado}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-sabado'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-sabado'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={1.5}>
                  <Checkbox />
                  <label>{TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.domingo}</label>
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-desde-domingo'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.desde}
                        fullWidth
                      />
                    }
                  />
                  <AppReactDatepicker
                    className='is-[100px]'
                    showTimeSelect
                    selected={time}
                    timeIntervals={15}
                    showTimeSelectOnly
                    dateFormat='h:mm aa'
                    id='time-only-picker-hasta-domingo'
                    onChange={(date: Date) => setTime(date)}
                    customInput={
                      <CustomTextField
                        label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.hasta}
                        fullWidth
                      />
                    }
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} md={12}>
              <CustomTextField
                required
                id='descripcion'
                label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.descripcion}
                rows={4}
                multiline
                fullWidth
              />
            </Grid>
          </Grid>
        </DialogContent>
        <Grid container justifyContent='center'>
          <DialogActions className='dialog-actions-dense'>
            <Button variant='contained' onClick={handleClose}>
              {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.botonGuardar}
            </Button>
            <Button color='secondary' variant='tonal' onClick={handleClose}>
              {TraduccionPages(useParams())?.Reseervaciones.ConfiguracionOperadores.botonCancelar}
            </Button>
          </DialogActions>
        </Grid>
      </Dialog>
    </>
  )
}

export default NewOperadores
