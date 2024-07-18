'use client'

// React Imports

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

// Component Imports
import DialogCloseButton from '@/components/Reservaciones/Configuracion/DialogCloseButton'

// Style Imports
import { Grid, Typography } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import CustomAvatar from '@/@core/components/mui/Avatar'

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
}

const ConfirmarDelete = ({ open, setOpen }: RoleDialogProps) => {
  const params = useParams()

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <Dialog scroll='body' open={open} onClose={handleClose} sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
      <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
        <i className='tabler-x' />
      </DialogCloseButton>
      <DialogTitle variant='h4' className='flex flex-col gap-2 text-center sm:pbe-6 sm:pli-16'>
        <span className='pl-52'>
          <CustomAvatar color='error' variant='rounded' size={60} skin='light'>
            <i className='tabler-alert-triangle'></i>
          </CustomAvatar>
        </span>
        {TraduccionPages(params).Compras.CategoriaEliminar.titulo}
      </DialogTitle>
      <form onSubmit={e => e.preventDefault()}>
        <DialogContent className='flex flex-col text-center'>
          <Grid container spacing={12}>
            <Grid item xs={12}>
              <Typography variant='h5' component='h2'>
                {TraduccionPages(params).Compras.CategoriaEliminar.subtitulo}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Button variant='contained' type='submit' color='error' className='w-3/4' onClick={handleClose}>
                {TraduccionPages(params).Compras.CategoriaEliminar.botonEliminar}
              </Button>
            </Grid>
            <Grid item xs={12} className='pt-6'>
              <Button variant='tonal' type='reset' className='w-3/4' onClick={handleClose}>
                {TraduccionPages(params).Compras.CategoriaEliminar.botonCancelar}
              </Button>
            </Grid>
          </Grid>
        </DialogContent>
      </form>
    </Dialog>
  )
}

export default ConfirmarDelete
