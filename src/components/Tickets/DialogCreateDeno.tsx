import Typography from '@mui/material/Typography'

import { Grid } from '@mui/material'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import { AddNewDemoninacion } from '@/libs/Tickets/TicketsMain'
import Alert from '@mui/material/Alert'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'

type Prop = {
  open: boolean
  onClose: () => void
}

const DialogCreateDeno = ({ open, onClose }: Prop) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 14) {
      setCurrentStep(14)
    }
  })

  const param = useParams()
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [denominacion, setDenominacion] = useState<number>(0)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const params = {
    empresaid: Values.empresaId,
    valor: denominacion
  }

  const handleClose = () => {
    onClose()
    setDenominacion(0)
    setCurrentStep(15)
  }

  const handleOnclick = () => {
    onClose()
    setDenominacion(0)
    AddNewDemoninacion(params).then(response => {
      console.log(response)

      if (response === 'Denominacion agregada correctamente') {
        setAlert({ message: response, severity: 'success' })
        window.location.reload()
      } else {
        setAlert({ message: 'Ocurrio un Error en la Creacion', severity: 'error' })
      }
    })
    setCurrentStep(15)
  }

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            {TraduccionPages(param).Tickets.ConfiguracionDialog.titulo}
          </Typography>

          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent className='step-15'>
          <CardContent className='flex justify-center flex-col items-center gap-10'>
            <Grid container spacing={8} justifyContent='center'>
              <Grid item xs={12} sm={20} md={10} lg={8} className='flex justify-center'>
                <CustomTextField
                  value={denominacion}
                  onChange={e => setDenominacion(Number(e.target.value))}
                  placeholder='Valor'
                  className='is-[150px]'
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={8}>
                <Button onClick={handleOnclick} variant='tonal'>
                  {TraduccionPages(param).Tickets.ConfiguracionDialog.guardar}
                </Button>
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  {TraduccionPages(param).Tickets.ConfiguracionDialog.cancelar}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCreateDeno
