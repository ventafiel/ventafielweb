import Typography from '@mui/material/Typography'
import { useState, useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'
import MenuItem from '@mui/material/MenuItem'
import { Grid } from '@mui/material'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

// import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { Secuencia } from '@/types/apps/Comprobantes/Secuencias'

type Prop = {
  open: boolean
  onClose: () => void
  data?: Secuencia
}

const DialogModificarNCF = ({ open, onClose, data }: Prop) => {
  const [fin, setFin] = useState<string>('')
  const [secuenciaText, setSecuenciaText] = useState<string>('')
  const [secuenciaFijaText, setSecuenciaFijaText] = useState<string>('')
  const [desde, setDesde] = useState<number>(0)
  const [hasta, setHasta] = useState<number>(0)
  const [dateCreate, setDateCreate] = useState<Date | null | undefined>(null)

  useEffect(() => {
    if (data) {
      setSecuenciaFijaText(...[String(data?.fijo)])
      setSecuenciaText(...[String(data?.secuenciaActual)])
      setDesde(...[Number(data?.desde)])
      setHasta(...[Number(data?.hasta)])
      setFin(...[data?.detener])

      setDateCreate(new Date(data?.fecha_vence))
    }
  }, [data])

  const handleClose = () => {
    onClose()
  }

  console.log(data)

  return (
    <>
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
            Modificar NCF
          </Typography>
          <Typography>{data?.tipo}</Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={8}>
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
                  onChange={e => setSecuenciaText(e.target.value)}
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
                  onChange={e => setFin(String(e.target.value))}
                  className='is-[150px]'
                  SelectProps={{ displayEmpty: true }}
                  placeholder='Si/No'
                >
                  <MenuItem key={1} value='no'>
                    No
                  </MenuItem>
                  <MenuItem key={2} value='si'>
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
                <Button onClick={handleClose} variant='tonal'>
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

export default DialogModificarNCF
