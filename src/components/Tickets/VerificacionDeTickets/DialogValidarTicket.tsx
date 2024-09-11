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
import { useEffect, useState } from 'react'
import { useTour } from '@reactour/tour'

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  NcfData?: (data: string) => void
}

const DialogValidarTicket = ({ open, setOpen, NcfData }: RoleDialogProps) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 9) {
      setCurrentStep(9)
    }
  })

  // States

  const [ncf, setncf] = useState('')

  const handleClose = () => {
    setOpen(false)
    setCurrentStep(10)
  }

  return (
    <Dialog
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
        Validar Tickets
      </DialogTitle>
      <form onSubmit={e => e.preventDefault()} className='step-10'>
        <DialogContent className='overflow-visible flex flex-col gap-6 pbs-0 sm:pli-16'>
          <Grid container spacing={12}>
            <Grid item xs={12}>
              <CustomTextField
                label='NCF'
                variant='outlined'
                fullWidth
                value={ncf}
                placeholder='Ingrese NCF'
                defaultValue={''}
                onChange={e => setncf(e.target.value)}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions className='justify-center pbs-0 sm:pbe-16 sm:pli-16'>
          <Button
            variant='contained'
            type='submit'
            onClick={() => {
              if (NcfData) {
                NcfData(ncf)
                setCurrentStep(10)
              }
            }}
          >
            Aceptar
          </Button>
          <Button variant='tonal' type='reset' color='secondary' onClick={handleClose}>
            Salir
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default DialogValidarTicket
