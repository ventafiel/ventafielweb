'use client'
import { useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import MenuItem from '@mui/material/MenuItem'

//import DialogContentText from '@mui/material/DialogContentText'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { Checkbox, Grid } from '@mui/material'

const NewOperadores = () => {
  // States
  const [open, setOpen] = useState<boolean>(false)

  const handleClickOpen = () => setOpen(true)

  const handleClose = () => setOpen(false)

  return (
    <>
      <Button
        variant='contained'
        startIcon={<i className='tabler-plus' />}
        className='is-full sm:is-auto'
        onClick={handleClickOpen}
      >
        Crear Operador
      </Button>
      <Dialog open={open} onClose={handleClose} aria-labelledby='form-dialog-title'>
        <DialogTitle id='form-dialog-title'>Crear Operador</DialogTitle>
        <DialogContent>
          {/* <DialogContentText className='mbe-3'>
            To subscribe to this website, please enter your email address here. We will send updates occasionally.
          </DialogContentText> */}
          <Grid container spacing={6}>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='nombreOperador' label='Nombre del Operador' />
              <CustomTextField required id='cedula' label='Cedula' />
            </Grid>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='email' label='Correo Electronico' />
              <CustomTextField required id='whatsapp' label='Whatsapp' />
            </Grid>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='puesto' label='Puesto' />
              <CustomTextField select required defaultValue='Activo' label='Disponibilidad' id='disponibilidad'>
                <MenuItem value={'Activo'}>Activo</MenuItem>
                <MenuItem value={'Inactivo'}>Inactivo</MenuItem>
              </CustomTextField>
            </Grid>

            {/* <CustomTextField id='name' autoFocus fullWidth type='email' label='Email Address' /> */}
          </Grid>
          <Grid>
            <Checkbox />
            <label>Lunes</label>
            <Checkbox />
            <label>Martes</label>
            <Checkbox />
            <label>Miercoles</label>
            <Checkbox />
            <label>Jueves</label>
            <Checkbox />
            <label>Viernes</label>
            <Checkbox />
            <label>Sabado</label>
            <Checkbox />
            <label>Domingo</label>
          </Grid>
        </DialogContent>
        <DialogActions className='dialog-actions-dense'>
          <Button onClick={handleClose}>Guardar</Button>
          <Button onClick={handleClose}>Cancelar</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default NewOperadores
