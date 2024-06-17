// React Imports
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
import { Grid } from '@mui/material'

const AddNewProductDialog = () => {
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
        Añadir Producto
      </Button>
      <Dialog open={open} onClose={handleClose} aria-labelledby='form-dialog-title'>
        <DialogTitle id='form-dialog-title'>Nuevo Producto</DialogTitle>
        <DialogContent>
          {/* <DialogContentText className='mbe-3'>
            To subscribe to this website, please enter your email address here. We will send updates occasionally.
          </DialogContentText> */}
          <Grid container spacing={6}>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='code' label='Codigo' />
            </Grid>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='number' label='Numero' />
            </Grid>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='price' label='Precio' />
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField select required fullWidth defaultValue='' label='Unidad' id='Unity'>
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={10}>Ten</MenuItem>
                <MenuItem value={20}>Twenty</MenuItem>
                <MenuItem value={30}>Thirty</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField select required fullWidth size='small' defaultValue='' label='Impuesto' id='tax'>
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Si</MenuItem>
                <MenuItem value={0}>No</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField required id='taxPercentage' label='% Impuesto' />
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label='Dividir Cantidad'
                id='divideQuantity'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Si</MenuItem>
                <MenuItem value={0}>No</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label='Programar Cambio de Precio'
                id='programPrizeChange'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Si</MenuItem>
                <MenuItem value={0}>No</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label='Dia de Cambio de Precio'
                id='PrizeChangeDay'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Si</MenuItem>
                <MenuItem value={0}>No</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label='Dia de Cambio de Precio'
                id='PrizeChangeDay'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>Si</MenuItem>
                <MenuItem value={0}>No</MenuItem>
              </CustomTextField>
            </Grid>
            {/* <CustomTextField id='name' autoFocus fullWidth type='email' label='Email Address' /> */}
          </Grid>
        </DialogContent>
        <DialogActions className='dialog-actions-dense'>
          <Button onClick={handleClose}>Disagree</Button>
          <Button onClick={handleClose}>Agree</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AddNewProductDialog
