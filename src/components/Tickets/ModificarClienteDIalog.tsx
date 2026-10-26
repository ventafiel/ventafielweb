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
    tipo_consumo: '0',
    grupoid: 0,
    tipocliente: '0',
    fechalimite: '',
    limite_credito: 0,
    status: '',
    genera_ncf: '',
    activarcredito: 'NA',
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

  const [grupos, setgrupos] = useState<GrupoCliente[]>([])

  const modificarCliente = async () => {
    ModificarCliente({
      clienteid: data.clienteid,
      empresaid: data.empresaid,
      nombre: data.nombrerazon,
      email: data.correo,
      referencia: data.referencia,
      tipoConsumo: data.tipo_consumo,
      tipocliente: data.tipocliente,
      limite_credito: Number(data.limite_credito),
      status: data.status,
      genera_ncf: data.genera_ncf,
      activarcredito: data.activarcredito,
      tolerancia: Number(data.tolerancia),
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

    setData({
      empresaid: dataDialog.empresaid,
      clienteid: dataDialog.clienteid,
      rncCliente: dataDialog.clienteRnc,
      nombreEmpresa: dataDialog.nombreEmpresa,
      correo: dataDialog.correo,
      terminos: Number(dataDialog.termino),
      referencia: dataDialog.referencia,
      nombrerazon: dataDialog.nombreCliente,
      tipo_consumo: '0',
      grupoid: Number(dataDialog.grupo),
      tipocliente: '0',
      fechalimite: (dataDialog.fecha_limite == null) ? String(new Date()?.toISOString().split('T')[0]) : dataDialog.fecha_limite,
      limite_credito: Number(dataDialog.l),
      status: dataDialog.status,
      genera_ncf: '',
      activarcredito: 'NA',
      tolerancia: 0.00
    })

  }, [dataDialog])

  useEffect(() => {
    GetClienteSingle({ empresaId: dataDialog.empresaid, clienteid: dataDialog.clienteid }).then(resp => {

      function tipoCliente(): string {
        if (String(resp.tipo).includes('Consumo Ticket')) {
          return 'Consumo Ticket'
        } else if (String(resp.tipo).includes('Consumo Tarjeta')) {
          return 'Consumo Tarjeta'
        } else {
          return '0'
        }
      }

      setData((prevValue) => ({
        ...prevValue,
        limite_credito: Number(resp?.limite_credito) || 0,
        correo: resp?.correo,
        referencia: resp?.referencia,
        genera_ncf: (resp?.genera_ncf == 'S' || resp?.genera_ncf == 'N') ? resp?.genera_ncf : '',
        fechalimite: (resp.fecha_limite == null) ? String(new Date()?.toISOString().split('T')[0]) : resp.fecha_limite,
        status: (resp?.status == 'ACT' || resp?.status == 'INA') ? resp?.status : '0',
        terminos: ((Number(resp?.terminoid) == null)) ? 0 : resp.terminoid,
        tipo_consumo: (resp?.tipo_consumo_value == 'P' || resp?.tipo_consumo_value == 'C') ? resp?.tipo_consumo_value : '0',
        tipoCliente: tipoCliente()
      }))

    })
  }, [dataDialog])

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
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Tickets.CreateClientTickets.IdRNC}
                  fullWidth
                  disabled
                  value={data.rncCliente}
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
                  onChange={e => handleInputChange('terminos', Number(e.target.value))}
                >
                  <MenuItem value={0}>
                    Sin definir
                  </MenuItem>
                  <MenuItem value={1}>
                    Contado
                  </MenuItem>
                  <MenuItem value={2}>
                    1 semana
                  </MenuItem>
                  <MenuItem value={3}>
                    15 días
                  </MenuItem>
                  <MenuItem value={4}>
                    30 días
                  </MenuItem>
                  <MenuItem value={5}>
                    45 días
                  </MenuItem>
                  <MenuItem value={6}>
                    60 días
                  </MenuItem>
                  <MenuItem value={7}>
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
                  <MenuItem key='0' value='0'>
                    Seleccionar
                  </MenuItem>
                  <MenuItem key='1' value='C'>
                    Crédito
                  </MenuItem>
                  <MenuItem key='2' value='P'>
                    Prepago
                  </MenuItem>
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
                  <MenuItem key={0} value={0}>
                    Seleccionar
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
                  <MenuItem key='0' value='0'>
                    Seleccionar
                  </MenuItem>
                  <MenuItem key='1' value='Consumo Tarjeta'>
                    Consumo Tarjeta
                  </MenuItem>
                  <MenuItem key='2' value='Consumo Ticket'>
                    Consumo Tickets
                  </MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={2} md={6} lg={4}>
                <AppReactDatepicker
                  selected={new Date(data?.fechalimite)}
                  id='select-endDate'
                  onChange={(e) => {

                    setData((prevValue) => ({
                      ...prevValue,
                      fechalimite: String((e as Date)?.toISOString().split('T')[0])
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
                <CustomTextField
                  label={'Estatus'}
                  fullWidth
                  select
                  value={data.status}
                  onChange={(e) => { setData((prev) => ({ ...prev, status: String(e.target.value) })) }}
                >
                  <MenuItem value='0'>
                    Seleccionar
                  </MenuItem>
                  <MenuItem value='ACT'>
                    Activo
                  </MenuItem>
                  <MenuItem value='INA'>
                    Inactivo
                  </MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={'Generar NCF al consumir'}
                  fullWidth
                  select
                  value={data.genera_ncf}
                  onChange={e => handleInputChange('genera_ncf', e.target.value)}
                >
                  <MenuItem value='NA'>
                    Seleccionar
                  </MenuItem>
                  <MenuItem value='S'>
                    Sí
                  </MenuItem>
                  <MenuItem value='N'>
                    No
                  </MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={'Activa límite de crédito'}
                  fullWidth
                  select
                  value={data.activarcredito}
                  onChange={e => handleInputChange('activarcredito', e.target.value)}
                >
                  <MenuItem value='NA'>
                    Seleccionar
                  </MenuItem>
                  <MenuItem value='S'>
                    Sí
                  </MenuItem>
                  <MenuItem value='N'>
                    No
                  </MenuItem>
                </CustomTextField>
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
