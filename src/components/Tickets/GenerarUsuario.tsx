import Typography from '@mui/material/Typography'
import { Grid } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useEffect, useState } from 'react'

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
import { CrearUsuario } from '@/libs/Tickets/TicketsMain'


type Prop = {
  open: boolean
  onClose: () => void
  dataDialog: any
}


const GenerarUsuario = ({ open, onClose, dataDialog }: Prop) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    setPassword('')
    setEmail('')
    setName('')

    onClose()
  }

  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')

  const [data, setData] = useState({
    empresaid: 0,
    usuarioid: valor.usuarioid,
    clienteid: 0,
    rncCliente: '',
    nombreEmpresa: '',
    correo: '',
    terminos: '',
    referencia: '',
    nombrerazon: '',
    tipo_consumo: 0,
    grupoid: '',
    tipocliente: '',
    fechalimite: '',
    limite_credito: 0,
    status: false,
    genera_ncf: false,
    activarcredito: false,
    tolerancia: false
  })

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  setTimeout(() => {
    if (alert) window.location.reload()
    setAlert(null)
  }, 5000)

  const GenerarUsuario = async () => {

    await CrearUsuario({ clienteid: data.clienteid, rolid: valor.usuarioRolId, nombre: name, correo: email, password: password, usuarioid: data.usuarioid })
      .then(resp => {
        setAlert({ message: resp, severity: 'success' })
      })
      .catch(error => {
        setAlert({ message: error, severity: 'error' })
      })

    setPassword('')
    setEmail('')
    setName('')

    handleClose()
  }

  useEffect(() => {
    const statusCliete = dataDialog.status === 'ACT' ? true : false

    setData({
      empresaid: dataDialog.empresaid,
      usuarioid: valor.usuarioid,
      clienteid: dataDialog.clienteid,
      rncCliente: dataDialog.clienteRnc,
      nombreEmpresa: dataDialog.nombreEmpresa,
      correo: '',
      terminos: dataDialog.termino,
      referencia: dataDialog.referencia,
      nombrerazon: dataDialog.nombreCliente,
      tipo_consumo: 0,
      grupoid: dataDialog.grupo,
      tipocliente: '',
      fechalimite: dataDialog.fecha_limite,
      limite_credito: 0,
      status: statusCliete,
      genera_ncf: false,
      activarcredito: false,
      tolerancia: false
    })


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
            Generar Usuario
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
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  required
                  label={'Nombre'}
                  fullWidth
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  required
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.correo}
                  fullWidth
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  required
                  type='password'
                  label={'Contraseña'}
                  fullWidth
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  {TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.boton2}
                </Button>
                <Button onClick={GenerarUsuario} variant='tonal'>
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

export default GenerarUsuario
