import Typography from '@mui/material/Typography'
import { useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'
import MenuItem from '@mui/material/MenuItem'
import { Grid } from '@mui/material'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import DialogCloseButton from '@components/utils/DialogCloseButton'

type Prop = {
  open: boolean
  onClose: () => void
  data: any
}

const DialogModificarNCF = ({ open, onClose, data }: Prop) => {
  const [tipo, setTipo] = useState<string>('')
  const [fin, setFin] = useState<string>('')
  const [secuenciaText, setSecuenciaText] = useState<string>('')
  const [secuenciaFijaText, setSecuenciaFijaText] = useState<string>('')
  const [desde, setDesde] = useState<string>('')
  const [hasta, setHasta] = useState<string>('')
  const [dateCreate, setDateCreate] = useState<Date | null | undefined>(null)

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
        <DialogTitle id='customized-dialog-title'>
          <Typography variant='h3' component='span' marginLeft={'110px'}>
            Modificar NCF
          </Typography>
          <Typography>{data.tipo}</Typography>
          <DialogCloseButton onClick={handleClose} disableRipple>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={8}>
              <Grid item xs={15}>
                <Typography>Tipo</Typography>
                <CustomTextField
                  select
                  id='select-country'
                  value={tipo}
                  onChange={e => setTipo(String(e.target.value))}
                  className='is-[500px]'
                  SelectProps={{ displayEmpty: true }}
                >
                  <MenuItem key={2} value='PRUEBA'>
                    Prueba prueba
                  </MenuItem>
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
                  onChange={e => setDesde(e.target.value)}
                  placeholder=''
                  className='is-[150px]'
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7}>
                <Typography>Hasta</Typography>
                <CustomTextField
                  value={hasta}
                  onChange={e => setHasta(e.target.value)}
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
