import Typography from '@mui/material/Typography'
import { Grid, FormControlLabel } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState, useEffect } from 'react'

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
import MenuItem from '@mui/material/MenuItem'
import { DisminuirCliente } from '@/libs/Tickets/TicketsMain'

type Prop = {
  open: boolean

  // Refrescardata: () => void
  onClose: () => void
  dataDialog: any
}

type Recarga = {
  empresaid: number
  rncCliente: string

  nombrerazon: string
  tipo: number
  concepto: string
  monto: number

  comprobante: boolean
  BalancePre: number
  BalanceCre: number
  BalanceCXC: number
}

const DisminuirBalanceCliente = ({ open, onClose, dataDialog }: Prop) => {
  // const Values = JSON.parse(localStorage.getItem('Values')!)
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    onClose()
  }


  const [Checked, setChecked] = useState(false)

  const [data, setData] = useState({
    empresaid: 0,
    usuarioid: valor.usuarioid,
    rncCliente: '',
    nombrerazon: '',
    tipo: '',
    concepto: '',
    monto: '',
    comprobante: false,
    BalancePre: 0,
    BalanceCre: 0,
    BalanceCXC: 0
  })

  const handleInputChange = (field: keyof Recarga, value: string | number | boolean) => {
    setData(prevData => ({
      ...prevData,
      [field]: value
    }))
  }

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  setTimeout(() => {
    //if (alert) window.location.reload()
    setAlert(null)
  }, 5000)

  const InsertarData = () => {
    if (Number(data.monto) >= 1) {
      DisminuirCliente(data)
        .then(resp => {
          setAlert({ message: resp, severity: 'success' })
        })
        .catch(error => {
          setAlert({ message: error, severity: 'success' })
        })
      handleClose()
    } else {
      setAlert({ message: 'La disminución no puede ser negativa', severity: 'error' })
    }
  }

  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    // setChecked()
    handleInputChange('comprobante', event.target.checked)
    setChecked(event.target.checked)
  }

  useEffect(() => {
    const data = {
      tipo: '',
      concepto: '',
      monto: '',
      comprobante: false,
      usuarioid: valor.usuarioid,
      empresaid: valor.empresaId,
      clienteid: dataDialog.clienteid,
      nombreEmpresa: dataDialog.nombreEmpresa,
      rncCliente: dataDialog.clienteRnc,
      nombrerazon: dataDialog.nombreCliente,
      BalancePre: dataDialog.balance_prepago,
      BalanceCre: dataDialog.balance_credito,
      BalanceCXC: dataDialog.balance_cxc,

      terminos: dataDialog.termino,

      cxc: dataDialog.balance_cxc
    }

    setData(data)
  }, [dataDialog])

  const listtipo = [
    {
      name: TraduccionPages(useParams())!.Tickets.AjusteCliente.tipodisminucion1,
      key: '0',
      values: 'C'
    },
    {
      name: TraduccionPages(useParams())!.Tickets.AjusteCliente.tipodisminucion2,
      key: '1',
      values: 'P'
    }
  ]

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
            {TraduccionPages(useParams())!.Tickets.DisminuirBalance}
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
              <Grid item xs={12} sm={2} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.IdRNC}
                  fullWidth
                  disabled
                  value={data.rncCliente}
                />
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.Razon}
                  fullWidth
                  disabled
                  value={data.nombrerazon}
                />
              </Grid>

              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.BalancePre}
                  fullWidth
                  disabled
                  value={data.BalancePre}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.BalanceCre}
                  fullWidth
                  disabled
                  value={data.BalanceCre}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.BalanceCXC}
                  fullWidth
                  disabled
                  variant='outlined'
                  placeholder='0.00'
                  value={data.BalanceCXC}
                />
              </Grid>

              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.tipoDismi}
                  fullWidth
                  select
                  value={data.tipo}
                  onChange={e => handleInputChange('tipo', e.target.value)}
                >
                  {listtipo.map(item => (
                    <MenuItem key={item.key} value={item.values}>
                      {item.name}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.conceptoDismi}
                  fullWidth
                  value={data.concepto}
                  onChange={e => handleInputChange('concepto', e.target.value)}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.MontDismui}
                  fullWidth
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={data.monto}
                  onChange={e => handleInputChange('monto', String(e.target.value))}
                />
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={4}>
                <FormControlLabel
                  control={<Switch checked={Checked} onChange={handleChangeCheck} />}
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.switchcxc}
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

export default DisminuirBalanceCliente
