import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'
import MenuItem from '@mui/material/MenuItem'
import { Grid } from '@mui/material'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { CreateSecuencia, GetTiposNcf } from '@/libs/ComprobantesApi/SecuenciasRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { useTour } from '@reactour/tour'

type Prop = {
  open: boolean
  onClose: () => void
  updateTable: () => void
}

type Tipos = {
  tipos?: { nombre?: string; tipo?: number }[]
}

// interface tipo={
//   tipo: number

// }
const DialogCreateNCF = ({ open, onClose, updateTable }: Prop) => {
  const { setCurrentStep } = useTour()

  useEffect(() => {
    if (open) {
      setCurrentStep(14)
    }
  })

  const [tipo, setTipo] = useState<number>()
  const [fin, setFin] = useState<Boolean>()
  const [secuenciaText, setSecuenciaText] = useState<number>()
  const [secuenciaFijaText, setSecuenciaFijaText] = useState<string>()
  const [desde, setDesde] = useState<number>()
  const [hasta, setHasta] = useState<number>()
  const [dateCreate, setDateCreate] = useState<Date | null | undefined>(null)
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const optiostipos = UseFidelizacionHook(GetTiposNcf, valor.rnc).data as Tipos

  // console.log(optiostipos.tipos)

  const handleClose = () => {
    onClose()
    setCurrentStep(15)
  }

  const resetFields = () => {
    setTipo(0)

    setFin(Boolean(0))
    setSecuenciaText(0)
    setSecuenciaFijaText('')
    setDesde(0)
    setHasta(0)
    setDateCreate(null)
  }

  const handleClick = () => {
    const params = {
      rnc: valor.rnc,
      tipo: tipo,
      fijo: secuenciaFijaText,
      desde: desde,
      hasta: hasta,
      secuencia: secuenciaText,
      detener: fin,
      createdAt: new Date(),
      fechaVence: dateCreate,
      estatus: 'INA'
    }

    CreateSecuencia(params)
      .then(response => {
        if (response.status) {
          setAlert({ message: response.message, severity: 'success' })
          onClose()
          resetFields()
        } else {
          setAlert({ message: 'Error: ' + response.message, severity: 'error' })
          resetFields()
        }
      })
      .catch(error => {
        console.error('Error:', error)
        resetFields()

        setAlert({ message: 'Failed to create secuencia', severity: 'error' })
      })
    setTimeout(() => {
      setAlert(null)
    }, 5000)

    // console.log(response)
    updateTable()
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
        <DialogTitle id='customized-dialog-title'>
          <Typography variant='h3' component='span' marginLeft={'110px'}>
            Crear Nueva Numeracion
          </Typography>
          <DialogCloseButton onClick={handleClose} disableRipple>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6 step-15'>
            <Grid container spacing={8}>
              <Grid item xs={15}>
                <Typography>Tipo</Typography>
                <CustomTextField
                  select
                  id='select-country'
                  value={tipo}
                  onChange={e => setTipo((Number(e.target.value)))}
                  className='is-[500px]'
                  SelectProps={{ displayEmpty: true }}
                >
                  {optiostipos.tipos?.map(option => (
                    <MenuItem key={option.tipo} value={option.tipo}>
                      {option.nombre}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>Secuencia Fija</Typography>
                <CustomTextField
                  value={secuenciaFijaText}
                  onChange={e => setSecuenciaFijaText(e.target.value)}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>Secuencia Actual</Typography>
                <CustomTextField
                  value={secuenciaText}
                  onChange={e => setSecuenciaText(Number(e.target.value))}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>Detener al Final</Typography>
                <CustomTextField
                  select
                  id='select-country'
                  value={fin}
                  onChange={e => setFin(Boolean(e.target.value))}
                  className='is-[150px]'
                  SelectProps={{
                    displayEmpty: true,
                  }}

                  placeholder='Si/No'
                >
                  <MenuItem key={1} value='false' >
                    No
                  </MenuItem>
                  <MenuItem key={2} value='true'>
                    Si
                  </MenuItem>

                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>Desde</Typography>
                <CustomTextField
                  value={desde}
                  onChange={e => setDesde(Number(e.target.value))}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>Hasta</Typography>
                <CustomTextField
                  value={hasta}
                  onChange={e => setHasta(Number(e.target.value))}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.3}>
                <Typography>Fecha de Vence</Typography>
                <AppReactDatepicker
                  boxProps={{ className: 'is-full' }}
                  selected={dateCreate}
                  placeholderText='YYYY-MM-DD'
                  dateFormat={'yyyy-MM-dd'}
                  onChange={(date: Date) => setDateCreate(date)}
                  customInput={<CustomTextField fullWidth />}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={3.7} marginLeft={'110px'}>
                <Button onClick={handleClick} variant='tonal'>
                  Guardar
                </Button>
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Cancelar
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCreateNCF
