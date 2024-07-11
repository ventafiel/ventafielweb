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
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

const AddNewProductDialog = () => {
  const params = useParams()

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
        {TraduccionPages(params)?.Tickets.ProductosTabla.boton}
      </Button>
      <Dialog open={open} onClose={handleClose} aria-labelledby='form-dialog-title'>
        <DialogTitle id='form-dialog-title'>Nuevo Producto</DialogTitle>
        <DialogContent>
          {/* <DialogContentText className='mbe-3'>
            To subscribe to this website, please enter your email address here. We will send updates occasionally.
          </DialogContentText> */}
          <Grid container spacing={6}>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='code' label={TraduccionPages(params)?.Tickets.ProductosTabla.codigo} />
            </Grid>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='number' label={TraduccionPages(params)?.Tickets.ProductosTabla.numero} />
            </Grid>
            <Grid item xs={12} md={12}>
              <CustomTextField required id='price' label={TraduccionPages(params)?.Tickets.ProductosTabla.precio} />
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                defaultValue=''
                label={TraduccionPages(params)?.Tickets.ProductosTabla.unidad}
                id='Unity'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={10}>{TraduccionPages(params)?.Tickets.ProductosTabla.diez}</MenuItem>
                <MenuItem value={20}>{TraduccionPages(params)?.Tickets.ProductosTabla.vente}</MenuItem>
                <MenuItem value={30}>{TraduccionPages(params)?.Tickets.ProductosTabla.trenta}</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField select required fullWidth size='small' defaultValue='' label='Impuesto' id='tax'>
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>{TraduccionPages(params)?.Tickets.ProductosTabla.si}</MenuItem>
                <MenuItem value={0}>{TraduccionPages(params)?.Tickets.ProductosTabla.no}</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                required
                id='taxPercentage'
                label={TraduccionPages(params)?.Tickets.ProductosTabla.porcentaje}
              />
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label={TraduccionPages(params)?.Tickets.ProductosTabla.dividir}
                id='divideQuantity'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>{TraduccionPages(params)?.Tickets.ProductosTabla.si}</MenuItem>
                <MenuItem value={0}>{TraduccionPages(params)?.Tickets.ProductosTabla.no}</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label={TraduccionPages(params)?.Tickets.ProductosTabla.programarCambio}
                id='programPrizeChange'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>{TraduccionPages(params)?.Tickets.ProductosTabla.si}</MenuItem>
                <MenuItem value={0}>{TraduccionPages(params)?.Tickets.ProductosTabla.no}</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label={TraduccionPages(params)?.Tickets.ProductosTabla.diaCambio}
                id='PrizeChangeDay'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>{TraduccionPages(params)?.Tickets.ProductosTabla.si}</MenuItem>
                <MenuItem value={0}>{TraduccionPages(params)?.Tickets.ProductosTabla.no}</MenuItem>
              </CustomTextField>
            </Grid>
            <Grid item xs={12} md={7}>
              <CustomTextField
                select
                required
                fullWidth
                size='small'
                defaultValue=''
                label={TraduccionPages(params)?.Tickets.ProductosTabla.diaCambio}
                id='PrizeChangeDay'
              >
                <MenuItem value=''>
                  <em>None</em>
                </MenuItem>
                <MenuItem value={1}>{TraduccionPages(params)?.Tickets.ProductosTabla.si}</MenuItem>
                <MenuItem value={0}>{TraduccionPages(params)?.Tickets.ProductosTabla.no}</MenuItem>
              </CustomTextField>
            </Grid>
            {/* <CustomTextField id='name' autoFocus fullWidth type='email' label='Email Address' /> */}
          </Grid>
        </DialogContent>
        <DialogActions className='dialog-actions-dense'>
          <Button onClick={handleClose}>{TraduccionPages(params)?.Tickets.ProductosTabla.cancelar}</Button>
          <Button onClick={handleClose}>{TraduccionPages(params)?.Tickets.ProductosTabla.aceptar}</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AddNewProductDialog
