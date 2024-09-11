import Typography from '@mui/material/Typography'
import { Grid, MenuItem } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'

// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
// import { UltimaSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import Alert from '@mui/material/Alert'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'

type Prop = {
  open: boolean
  onClose: () => void
  dataDialog: any
}

type Cliente = {
  empresaid: number
  rncCliente: string
  nombreEmpresa: string
  correo: string
  terminos: string
  referencia: string
  nombrerazon: string
  tipoConsumo: number
  grupocliente: string
  tipocliente: string
  fechalimite: string
  limitecredito: number
  Estado: boolean
  generarncf: boolean
  activarcredito: boolean
  tolerancia: boolean
}

// type DatosPais = {
//   pais: string
//   estado: string
//   ciudad: string
// a

// type MiObjeto = {
//   id: number[]
//   datospais: DatosPais[]
// }

const ModificarClienteDIalog = ({ open, onClose, dataDialog }: Prop) => {
  // const Values = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    onClose()
  }

  // let ultimoId: MiObjeto | undefined

  // const response = UseFidelizacionRequestApi(UltimaSucursal, Values.rnc)
  // const data2 = response.data

  const [Checked, setChecked] = useState<boolean>()

  // if (data2) {
  //   ultimoId = data2 as unknown as MiObjeto
  //   console.log(ultimoId)
  // } else {
  //   console.error('Data is undefined or null')
  // }

  // const id = Number(ultimoId?.id) + 1
  // const idsucursal = id + Values.rnc

  // useEffect(() => {
  //   setData(prevData => ({
  //     ...prevData,
  //     nombreEmpresa: String(idsucursal),
  //     pais: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].pais : '',
  //     estado: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].estado : '',
  //     ciudad: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].ciudad : ''
  //   }))
  // }, [idsucursal, Values.rnc])

  const [data, setData] = useState({
    empresaid: 0,
    rncCliente: '',
    nombreEmpresa: dataDialog.nombrecliente,
    correo: '',
    terminos: '',
    referencia: '',
    nombrerazon: '',
    tipoConsumo: 0,
    grupocliente: '',
    tipocliente: '',
    fechalimite: '',
    limitecredito: 0,
    Estado: false,
    generarncf: false,
    activarcredito: false,
    tolerancia: false
  })

  const handleInputChange = (field: keyof Cliente, value: string | number) => {
    setData(prevData => ({
      ...prevData,
      [field]: value
    }))
  }

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  setTimeout(() => {
    if (alert) window.location.reload()
    setAlert(null)
  }, 5000)

  const InsertarData = () => {
    console.log(data)
  }

  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    setChecked(event.target.checked)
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
        maxWidth='md'
        fullWidth
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            {TraduccionPages(useParams())!.Tickets.EditarCliente}
          </Typography>

          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
            <Grid container spacing={{ xs: 2, md: 5 }}>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  disabled
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.Nombre}
                  fullWidth
                  value={data.nombreEmpresa}
                  onChange={e => handleInputChange('nombreEmpresa', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.IdRNC}
                  fullWidth
                  disabled
                  value={data.rncCliente}
                  onChange={e => handleInputChange('rncCliente', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.correo}
                  fullWidth
                  value={data.correo}
                  onChange={e => handleInputChange('correo', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.terminos}
                  fullWidth
                  value={data.correo}
                />
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.Referencia}
                  fullWidth
                  value={data.referencia}
                  onChange={e => handleInputChange('referencia', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={15}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.Razon}
                  fullWidth
                  value={data.nombrerazon}
                  onChange={e => handleInputChange('nombrerazon', e.target.value)}
                />
              </Grid>

              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.tipoCon}
                  fullWidth
                  select
                  value={data.tipoConsumo}
                  onChange={e => handleInputChange('tipoConsumo', e.target.value)}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.Grupo}
                  fullWidth
                  select
                  value={data.grupocliente}
                  onChange={e => handleInputChange('grupocliente', e.target.value)}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.TipoCliente}
                  select
                  fullWidth
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={data.tipocliente}
                  onChange={e => handleInputChange('tipocliente', String(e.target.value))}
                >
                  <MenuItem key='1' value='0'>
                    Tarjeta
                  </MenuItem>{' '}
                  <MenuItem key='2' value='1'>
                    Tickets
                  </MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.FechaLC}
                  fullWidth
                  value={data.fechalimite}
                  onChange={e => handleInputChange('fechalimite', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.LimiteC}
                  fullWidth
                  value={data.limitecredito}
                  onChange={e => handleInputChange('limitecredito', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.tolerancia}
                  fullWidth
                  value={data.tolerancia}
                  onChange={e => handleInputChange('tolerancia', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <FormControlLabel
                  control={<Switch checked={Checked} onChange={handleChangeCheck} />}
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.SwitchEstado}
                  labelPlacement='start'
                  sx={{ display: 'flex', alignItems: 'center', marginLeft: 1, marginRight: 1 }}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <FormControlLabel
                  control={<Switch checked={Checked} onChange={handleChangeCheck} />}
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.SwitchGenerarNcf}
                  labelPlacement='start'
                  sx={{ display: 'flex', alignItems: 'center', marginLeft: 1, marginRight: 1 }}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <FormControlLabel
                  control={<Switch checked={Checked} onChange={handleChangeCheck} />}
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.SwitcActivaLC}
                  labelPlacement='start'
                  sx={{ display: 'flex', alignItems: 'center', marginLeft: 1, marginRight: 1 }}
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  {TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.boton2}
                </Button>
                <Button onClick={InsertarData} variant='tonal'>
                  {TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.boton1}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ModificarClienteDIalog
