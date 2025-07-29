import Typography from '@mui/material/Typography'
import { Grid } from '@mui/material'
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

// import Switch from '@mui/material/Switch'
import MenuItem from '@mui/material/MenuItem'
import { AjusteCxc } from '@/libs/Tickets/TicketsMain'

type Prop = {
  open: boolean
  onClose: () => void
  dataDialog: any
}

type Recarga = {
  empresaid: number
  clienteid: number
  rncCliente: string

  nombrerazon: string

  tipo: number
  concepto: string
  tipoOperacion: string
  monto: number

  comprobante: boolean
  BalancePre: number
  BalanceCre: number
  BalanceCXC: number
}

const AjusteCxC = ({ open, onClose, dataDialog }: Prop) => {
  // const Values = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    onClose()
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const [Checked, setChecked] = useState(false)

  const [data, setData] = useState({
    empresaid: 0,
    usuarioid: valor.usuarioid,
    clienteid: 0,
    rncCliente: '',
    nombrerazon: '',
    tipo: '',
    concepto: '',
    monto: '',
    tipoOperacion: '',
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
      AjusteCxc(data)
        .then(resp => {
          setAlert({ message: resp, severity: 'success' })
        })
        .catch(error => {
          setAlert({ message: error, severity: 'success' })
        })
      handleClose()
    } else {
      setAlert({ message: 'El monto no puede ser negativo', severity: 'error' })
    }

    //window.location.reload
  }

  // const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   // setChecked()
  //   handleInputChange('comprobante', event.target.checked)
  //   setChecked(event.target.checked)
  // }

  useEffect(() => {
    const data = {
      empresaid: valor.empresaId,
      usuarioid: valor.usuarioid,
      clienteid: dataDialog.clienteid,
      nombreEmpresa: dataDialog.nombreEmpresa,
      rncCliente: dataDialog.clienteRnc,
      nombrerazon: dataDialog.nombreCliente,
      BalancePre: dataDialog.balance_prepago,
      BalanceCre: dataDialog.balance_credito,
      BalanceCXC: dataDialog.balance_cxc,

      terminos: dataDialog.termino,

      cxc: dataDialog.balance_cxc,
      tipoOperacion: '',
      concepto: '',
      tipo: '',
      comprobante: false,

      monto: ''
    }

    setData(data)
  }, [dataDialog])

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
            Ajuste de Cuentas por Cobrar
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

              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.cxc}
                  fullWidth
                  disabled
                  value={data.BalanceCXC}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.operacion}
                  fullWidth
                  select
                  value={data.tipoOperacion}
                  onChange={e => handleInputChange('tipoOperacion', e.target.value)}
                >
                  <MenuItem value='A'>Aumentar</MenuItem>
                  <MenuItem value='D'>Disminuir</MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.ConceptoCXC}
                  fullWidth
                  value={data.concepto}
                  onChange={e => handleInputChange('concepto', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.MontoCXC}
                  fullWidth
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={data.monto}
                  onChange={e => handleInputChange('monto', String(e.target.value))}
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

export default AjusteCxC
