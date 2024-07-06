'use client'

// React Imports

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'

// Component Imports
import DialogCloseButton from '@/components/Reservaciones/Configuracion/DialogCloseButton'
import CustomTextField from '@core/components/mui/TextField'

// Style Imports
import { Grid } from '@mui/material'

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: object
}

const DialogCrearRestaurante = ({ open, setOpen, data }: RoleDialogProps) => {
  // States

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <Dialog
      fullWidth
      maxWidth='md'
      scroll='body'
      open={open}
      onClose={handleClose}
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
    >
      <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
        <i className='tabler-x' />
      </DialogCloseButton>
      <DialogTitle variant='h4' className='flex flex-col gap-2 text-center sm:pbs-16 sm:pbe-6 sm:pli-16'>
        {data ? 'Modificar Mesa' : 'Crear Mesa'}
      </DialogTitle>
      <form onSubmit={e => e.preventDefault()}>
        <DialogContent className='overflow-visible flex flex-col gap-6 pbs-0 sm:pli-16'>
          <Grid container spacing={12}>
            <Grid item xs={4}>
              <CustomTextField
                label='Nombre'
                variant='outlined'
                fullWidth
                placeholder='Salon A'
                defaultValue={data}
                onChange={e => e.target.value}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                label='Cantidad de personas'
                variant='outlined'
                fullWidth
                placeholder='$500'
                defaultValue={data}
                onChange={e => e.target.value}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                label='Cantidad de Mesas'
                variant='outlined'
                fullWidth
                placeholder='8'
                defaultValue={data}
                onChange={e => e.target.value}
              />
            </Grid>
          </Grid>
          <Grid container spacing={12}>
            <Grid item xs={4}>
              <CustomTextField
                label='Tipo'
                variant='outlined'
                fullWidth
                placeholder='Vip'
                defaultValue={data}
                onChange={e => e.target.value}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                label='Localizacion'
                variant='outlined'
                fullWidth
                placeholder='Terraza'
                defaultValue={data}
                onChange={e => e.target.value}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                label='Precio de Reservacion'
                variant='outlined'
                fullWidth
                placeholder='$500'
                defaultValue={data}
                onChange={e => e.target.value}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions className='justify-center pbs-0 sm:pbe-16 sm:pli-16'>
          <Button variant='contained' type='submit' onClick={handleClose}>
            Guardar
          </Button>
          <Button variant='tonal' type='reset' color='secondary' onClick={handleClose}>
            Cancelar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default DialogCrearRestaurante
