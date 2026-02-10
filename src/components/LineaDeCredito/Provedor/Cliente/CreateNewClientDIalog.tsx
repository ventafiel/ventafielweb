import Typography from '@mui/material/Typography'
import { Grid, MenuItem } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState, useEffect } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { UltimaSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import Alert from '@mui/material/Alert'
import { CrearCliente, BuscarRazonSocial } from '@/libs/Tickets/TicketsMain'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetEmpresasByEmpresaid } from '@/libs/UserData'

import type { optionsEmpresas } from './ClientsTable'

type Prop = {
  open: boolean
  onClose: () => void
  onFinish: () => void
}

type Cliente = {
  empresaid: number
  rnc: string

  //referencia: string
  nombre: string
  email: string
  direccion: string
  sector: string
  telefono: string
  tipoConsumo: string
  tipoComprobante: number
}

type DatosPais = {
  pais: string
  estado: string
  ciudad: string
}

type MiObjeto = {
  id: number[]
  datospais: DatosPais[]
}

const CreateNewClientDIalog = ({ open, onClose, onFinish }: Prop) => {
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    setData({
      empresaid: Values.empresaId,
      rnc: '',

      //  referencia: '',
      nombre: '',
      email: '',
      direccion: '',
      sector: '',
      telefono: '',
      tipoConsumo: 'Consumo Tarjeta',
      tipoComprobante: 0
    })
    onClose()
  }

  const handleFinish = () => {
    setData({
      empresaid: Values.empresaId,
      rnc: '',

      //referencia: '',
      nombre: '',
      email: '',
      direccion: '',
      sector: '',
      telefono: '',
      tipoConsumo: 'Consumo Tarjeta',
      tipoComprobante: 0
    })
    onFinish()
  }

  let ultimoId: MiObjeto | undefined

  const response = UseFidelizacionRequestApi(UltimaSucursal, Values.rnc)
  const data2 = response.data

  if (data2) {
    ultimoId = data2 as unknown as MiObjeto
    console.log(ultimoId)
  } else {
    console.error('Data is undefined or null')
  }

  const id = Number(ultimoId?.id) + 1
  const idsucursal = id + Values.rnc



  useEffect(() => {
    setData(prevData => ({
      ...prevData,
      nombreEmpresa: String(idsucursal),
      pais: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].pais : '',
      estado: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].estado : '',
      ciudad: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].ciudad : ''
    }))
  }, [idsucursal, Values.rnc])

  const listTipoComprobante = [
    {
      name: ' SIN COMPROBANTE ',
      valor: '0',
      key: '0'
    },
    {
      name: ' CON VALOR FISCAL ',
      valor: '1',
      key: '0'
    },
    {
      name: ' GUBERNAMENTAL ',
      valor: '2',
      key: '0'
    },
    {
      name: ' REGIMEN ESPECIAL ',
      valor: '3',
      key: '0'
    }
  ]

  const [isFieldEnabled, setIsFieldEnabled] = useState<boolean>(false)

  const [data, setData] = useState<Cliente>({
    empresaid: Values.empresaId,
    rnc: '',

    //referencia: '',
    nombre: '',
    email: '',
    direccion: '',
    sector: '',
    telefono: '',
    tipoConsumo: 'Consumo Tarjeta',
    tipoComprobante: 0
  })

  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, data.empresaid).data as optionsEmpresas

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
    // if (alert)
    setAlert(null)
  }, 5000)

  const InsertarData = () => {
    CrearCliente(data)
      .then(resp => {
        setAlert({ message: resp, severity: 'success' })

        // console.log(resp, 'respuesta de creacion de clientes')
      })
      .catch(error => {
        setAlert({ message: error, severity: 'error' })
      })
      .finally(() => {
        handleFinish()

        //window.location.reload()
      })
  }

  const BuscarCliente = () => {
    BuscarRazonSocial(data.rnc).then(resp => {
      handleInputChange('nombre', resp.nombre)

      if (resp && resp.nombre === 'Cliente no existe en la DGII') {
        setIsFieldEnabled(true)
      } else {
        setIsFieldEnabled(false)
      }
    })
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
            Crear Cliente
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
              {/* Modificado: Se agregó condición Values.tipoUsuariO === 'v' para ocultar el campo Empresa de clientes ('c') y proveedores ('p') */}
              {Values.tipoUsuariO === 'v' && (
                <Grid item xs={12} sm={2} md={6} lg={15}>
                  <CustomTextField
                    select
                    disabled
                    label={'Empresa'}
                    fullWidth
                    value={data.empresaid}
                    aria-readonly
                  >
                    {optionsEmpresas.map(option => (
                      <MenuItem key={option.empresaid} value={option.empresaid}>
                        {option.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
              )}
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'RNC o Cédula'}
                  fullWidth
                  value={data.rnc}
                  onChange={e => handleInputChange('rnc', e.target.value)}
                />
              </Grid>
              {/* <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Referencia'}
                  fullWidth
                  value={data.referencia}
                  onChange={e => handleInputChange('referencia', e.target.value)}
                />
              </Grid> */}
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Nombre o Razón social'}
                  fullWidth
                  disabled={!isFieldEnabled}
                  value={data.nombre}
                  onChange={e => handleInputChange('nombre', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Tipo de Comprobante'}
                  fullWidth
                  select
                  value={data.tipoComprobante}
                  onChange={e => handleInputChange('tipoComprobante', e.target.value)}
                >
                  {listTipoComprobante.map(item => (
                    <MenuItem key={item.key} value={item.valor !== null ? item.valor : ''}>
                      {item.name}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Correo electrónico'}
                  fullWidth
                  value={data.email}
                  onChange={e => handleInputChange('email', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Dirección'}
                  fullWidth
                  value={data.direccion}
                  onChange={e => handleInputChange('direccion', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Sector/Ciudad'}
                  fullWidth
                  value={data.sector}
                  onChange={e => handleInputChange('sector', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Teléfono'}
                  fullWidth
                  value={data.telefono}
                  onChange={e => handleInputChange('telefono', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={6}>
                <CustomTextField
                  label={'Tipo de Cliente'}
                  select
                  fullWidth
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={data.tipoConsumo}
                  onChange={e => handleInputChange('tipoConsumo', String(e.target.value))}
                >
                  <MenuItem key='1' value='Consumo Tarjeta'>
                    Tarjeta
                  </MenuItem>{' '}
                  <MenuItem key='2' value='Consumo Ticket'>
                    Tickets
                  </MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Cancelar
                </Button>
                <Button onClick={InsertarData} variant='tonal'>
                  Guardar
                </Button>
                <Button onClick={BuscarCliente} variant='tonal'>
                  Buscar Rnc{' '}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default CreateNewClientDIalog
