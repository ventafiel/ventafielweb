import Typography from '@mui/material/Typography'
import { Grid, MenuItem } from '@mui/material'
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
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import { GetClienteSingle, GetGruposClientes, ModificarCliente } from '@/libs/Tickets/TicketsMain'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import type { GrupoCliente } from '@/types/apps/Tickets/GrupoClientes'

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
  tipo_consumo: number
  grupoid: string
  tipocliente: string
  fechalimite: string
  limite_credito: number
  status: boolean
  genera_ncf: boolean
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
  const [fechaLimite, setFechaLimite] = useState<Date>(new Date())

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
    clienteid: 0,
    rncCliente: '',
    nombreEmpresa: '',
    correo: '',
    terminos: 0,
    referencia: '',
    nombrerazon: '',
    tipo_consumo: 0,
    grupoid: 0,
    tipocliente: '0',
    fechalimite: '',
    limite_credito: 0,
    status: false,
    genera_ncf: false,
    activarcredito: false,
    tolerancia: 0.00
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
    //if (alert) window.location.reload()
    setAlert(null)
  }, 5000)

  const handleChangeCheck = (event: React.ChangeEvent<HTMLInputElement>) => {
    setChecked(Boolean(event.target.checked))
  }

  const [grupos, setgrupos] = useState<GrupoCliente[]>([])

  const modificarCliente = async () => {
    ModificarCliente({
      clienteid: data.clienteid,
      empresaid: data.empresaid,
      nombre: data.nombrerazon,
      email: data.correo,
      referencia: data.referencia,
      tipoConsumo: data.tipocliente,
      tipoComprobante: data.tipo_consumo,
      limite_credito: data.limite_credito,
      status: data.status,
      genera_ncf: data.genera_ncf,
      activarcredito: data.activarcredito,
      tolerancia: data.tolerancia,
      fecha_limite: String(data.fechalimite),
      terminos: Number(data.terminos),
      grupoid: data.grupoid
    })
      .then(resp => {
        if (resp != '1') {
          setAlert({ message: resp, severity: 'success' })
        } else {
          setAlert({ message: 'Error al modificar cliente', severity: 'error' })
        }

        // console.log(resp, 'respuesta de creacion de clientes')
      })
      .catch(error => {
        setAlert({ message: error, severity: 'error' })
      })
      .finally(() => {
        handleClose()
      })
  }

  useEffect(() => {

    const statusCliete = dataDialog.status === 'ACT' ? true : false

    setData({
      empresaid: dataDialog.empresaid,
      clienteid: dataDialog.clienteid,
      rncCliente: dataDialog.clienteRnc,
      nombreEmpresa: dataDialog.nombreEmpresa,
      correo: dataDialog.correo,
      terminos: Number(dataDialog.termino),
      referencia: dataDialog.referencia,
      nombrerazon: dataDialog.nombreCliente,
      tipo_consumo: 0,
      grupoid: Number(dataDialog.grupo),
      tipocliente: '0',
      fechalimite: String(dataDialog.fecha_limite),
      limite_credito: Number(dataDialog.l),
      status: statusCliete,
      genera_ncf: false,
      activarcredito: false,
      tolerancia: 0.00
    })
    if (dataDialog.fechalimite != null && dataDialog.fechalimite != undefined) { setFechaLimite(new Date(data?.fechalimite)) }

    // setData({
    //   empresaid: dataDialog.empresaid,
    //   clienteid: dataDialog.clienteid,
    //   rncCliente: dataDialog.clienteRnc,
    //   nombreEmpresa: dataDialog.nombreEmpresa,
    //   correo: '',
    //   terminos: dataDialog.termino,
    //   referencia: dataDialog.referencia,
    //   nombrerazon: dataDialog.nombreCliente,
    //   tipo_consumo: dataDialog.tipo,
    //   grupoid: dataDialog.grupo,
    //   tipocliente: dataDialog.tipo,
    //   fechalimite: dataDialog.fecha_limite,
    //   limite_credito: dataDialog.limite_credito,
    //   status: dataDialog.status,
    //   genera_ncf: false,
    //   activarcredito: false,
    //   tolerancia: false
    // })

  }, [dataDialog])

  useEffect(() => {
    GetClienteSingle({ empresaId: dataDialog.empresaid, clienteid: dataDialog.clienteid }).then(resp => {
      const generaNcf = resp.genera_ncf === 'S' ? true : false

      setData((prevValue) => ({
        ...prevValue,
        limite_credito: Number(resp?.limite_credito) || 0,
        correo: resp?.correo,
        referencia: resp?.referido,
        genera_ncf: generaNcf,
        fechalimite: resp?.fecha_limite

      }))

    })
  }, [dataDialog])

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

  const _getGrupoClientes = async () => {
    try {
      const response = await GetGruposClientes({ empresaid: data.empresaid });

      setgrupos(response as GrupoCliente[]);

    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    _getGrupoClientes();
  }, [data.empresaid])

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
                  select
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.terminos}
                  fullWidth
                  value={data.terminos}
                  onChange={e => handleInputChange('terminos', e.target.value)}
                >
                  <MenuItem key={0} value={0}>
                    Sin definir
                  </MenuItem>
                  <MenuItem key={1} value={7}>
                    1 semana
                  </MenuItem>
                  <MenuItem key={2} value={15}>
                    15 días
                  </MenuItem>
                  <MenuItem key={3} value={30}>
                    30 días
                  </MenuItem>
                  <MenuItem key={4} value={45}>
                    45 días
                  </MenuItem>
                  <MenuItem key={5} value={60}>
                    60 días
                  </MenuItem>
                  <MenuItem key={6} value={90}>
                    90 días
                  </MenuItem>
                </CustomTextField>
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
                  value={data.tipo_consumo}
                  onChange={e => handleInputChange('tipo_consumo', e.target.value)}
                >
                  {listTipoComprobante.map(item => (
                    <MenuItem key={item.key} value={item.valor !== null ? item.valor : ''}>
                      {item.name}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.Grupo}
                  fullWidth
                  select
                  value={data.grupoid}
                  onChange={e => handleInputChange('grupoid', e.target.value)}
                >
                  <MenuItem key='0' value='0'>
                    Todos
                  </MenuItem>
                  {grupos.map(item => (
                    <MenuItem key={item.Id} value={item.Id}>
                      {item.nombre}
                    </MenuItem>
                  ))}
                </CustomTextField>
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
                  </MenuItem>
                  <MenuItem key='2' value='1'>
                    Tickets
                  </MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={4}>
                <AppReactDatepicker
                  selected={fechaLimite}
                  id='select-endDate'
                  onChange={(e) => {
                    setFechaLimite(e as Date)
                    setData((prevValue) => ({
                      ...prevValue,
                      fechalimite: String((e as Date).toISOString().split('T')[0])
                    }))
                  }}
                  placeholderText={'Fecha límite de crédito'}
                  customInput={
                    <CustomTextField label={'Fecha límite de crédito'} required fullWidth />
                  }
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.LimiteC}
                  fullWidth
                  value={data.limite_credito}
                  onChange={e => handleInputChange('limite_credito', e.target.value)}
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
                  control={<Switch checked={Checked} onChange={
                    () => {

                    }
                  } />}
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
                <Button onClick={modificarCliente} variant='tonal'>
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
