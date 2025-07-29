import Typography from '@mui/material/Typography'
import { Grid } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import MenuItem from '@mui/material/MenuItem'

// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
// import { UltimaSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import Alert from '@mui/material/Alert'

// import Switch from '@mui/material/Switch'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import TextField from '@mui/material/TextField'
import { PagoCliente } from '@/libs/Tickets/TicketsMain'

type Prop = {
  open: boolean

  // Refrescardata: () => void
  onClose: () => void
  dataDialog: any
}

type Recarga = {
  empresaid: number
  nombreEmpresa: string
  rncCliente: string

  nombrerazon: string
  tipo: number
  concepto: string
  monto: number

  comprobante: boolean
  BalancePre: number
  BalanceCre: number
  BalanceCXC: number
  cxc: number
  formaPago: number
  ConceptoPago: string
  referencia: string
  terminos: number
  MontoPago: number
  LimiteCredito: Date
}

const FuncionPagoClientes = ({ open, onClose, dataDialog }: Prop) => {
  // const Values = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    onClose()
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)

  console.log(dataDialog)

  // const [Checked, setChecked] = useState(false)

  const [data, setData] = useState({
    empresaid: 0,
    usuarioid: valor.usuarioid,
    nombreEmpresa: dataDialog.nombreEmpresa,
    rncCliente: dataDialog.clienteRnc,
    nombrerazon: dataDialog.nombreCliente,
    clienteid: dataDialog.clienteid,
    tipo: '',
    concepto: '',
    monto: '',
    comprobante: false,
    BalancePre: dataDialog.balance_prepago,
    BalanceCre: dataDialog.balance_credito,
    BalanceCXC: dataDialog.balance_cxc,
    LimiteCredito: new Date(),
    terminos: '',
    referencia: '',
    formaPago: '',
    cxc: dataDialog.balance_cxc,
    MontoPago: 0,
    ConceptoPago: ''
  })

  const handleInputChange = (field: keyof Recarga, value: string | number | boolean | Date) => {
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
    PagoCliente(data)
      .then(resp => {
        setAlert({ message: resp, severity: 'success' })
      })
      .catch(error => {
        setAlert({ message: error, severity: 'success' })
      })
    handleClose()

    //    window.location.reload
  }

  useEffect(() => {
    const data = {
      empresaid: valor.empresaId,
      usuarioid: valor.usuarioid,
      nombreEmpresa: dataDialog.nombreEmpresa,
      rncCliente: dataDialog.clienteRnc,
      nombrerazon: dataDialog.nombreCliente,
      clienteid: dataDialog.clienteid,
      tipo: '',
      concepto: '',
      monto: '',
      comprobante: false,
      BalancePre: dataDialog.balance_prepago,
      BalanceCre: dataDialog.balance_credito,
      BalanceCXC: dataDialog.balance_cxc,
      LimiteCredito: new Date(),
      terminos: dataDialog.termino,
      referencia: '',
      formaPago: '',
      cxc: dataDialog.balance_cxc,
      MontoPago: 0,
      ConceptoPago: ''
    }

    setData(data)
  }, [dataDialog])

  const listPaymentMethod = [
    {
      name: TraduccionPages(useParams())!.Tickets.listPaymentMethods.cheque,
      key: '0',
      values: 'CK'
    },
    {
      name: TraduccionPages(useParams())!.Tickets.listPaymentMethods.transferencia,
      key: '1',
      values: 'TRA'
    },
    {
      name: TraduccionPages(useParams())!.Tickets.listPaymentMethods.efectivo,
      key: '2',
      values: 'EFE'
    },
    {
      name: TraduccionPages(useParams())!.Tickets.listPaymentMethods.tarjeta,
      key: '3',
      values: 'TAR'
    },
    {
      name: TraduccionPages(useParams())!.Tickets.listPaymentMethods.otro,
      key: '4',
      values: 'OTR'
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
            {TraduccionPages(useParams())!.Tickets.funcionpago}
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
                  disabled
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.Nombre}
                  fullWidth
                  value={data.nombreEmpresa}
                  onChange={e => handleInputChange('nombreEmpresa', e.target.value)}
                />
              </Grid>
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
                  value={data.cxc}
                  onChange={e => handleInputChange('cxc', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.formaPago}
                  fullWidth
                  select
                  value={data.formaPago}
                  onChange={e => handleInputChange('formaPago', e.target.value)}
                >
                  {listPaymentMethod.map(item => (
                    <MenuItem key={item.key} value={item.values}>
                      {item.name}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.ConceptoPago}
                  fullWidth
                  value={data.ConceptoPago}
                  onChange={e => handleInputChange('ConceptoPago', String(e.target.value))}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.MontoPago}
                  fullWidth
                  variant='outlined'
                  value={data.monto}
                  onChange={e => handleInputChange('monto', String(e.target.value))}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.noreferencia}
                  fullWidth
                  variant='outlined'
                  value={data.referencia}
                  onChange={e => handleInputChange('referencia', String(e.target.value))}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.AjusteCliente.terminos}
                  fullWidth
                  variant='outlined'
                  disabled
                  value={data.terminos}
                  onChange={e => handleInputChange('terminos', String(e.target.value))}
                />
              </Grid>
              <Grid item xs={4}>
                <AppReactDatepicker
                  selected={data.LimiteCredito}
                  showYearDropdown
                  showMonthDropdown
                  onChange={(date: Date) => handleInputChange('LimiteCredito', date)}
                  placeholderText='YYYY-MM-DD'
                  dateFormat={'yyyy-MM-dd'}
                  customInput={<TextField value={data.LimiteCredito} fullWidth />}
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

export default FuncionPagoClientes
