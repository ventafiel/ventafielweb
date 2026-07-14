'use client'

import type { FacturaType } from '@/types/apps/Comprobantes/CreacionFacturas'
import {
  Button,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
  Alert
} from '@mui/material'
import { useEffect, useState } from 'react'
import DialogCloseButton from '../utils/DialogCloseButton'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { FindCredenciales, PostFactura } from '@/libs/ComprobantesApi/ComprobantesRequest'
import { useTour } from '@reactour/tour'
import { DropDownSucursales } from './DropDownSucursales'

type Prop = {
  open: boolean
  onClose: () => void
  Filtros: any
}

type FindCredencialesType = {
  credenciales: { nombre?: string }[]
}

const DialogCreateFactura = ({ open, onClose, Filtros }: Prop) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 6) {
      setCurrentStep(6)
    }
  })

  const [fecha, setdateDesde] = useState<Date>(new Date())
  const [fecha_emision, setdateEmision] = useState<Date>(new Date())


  //const Values = JSON.parse(localStorage.getItem('Values')!)

  /* const ValuesFiltros: FacturaType = {
    productos: [{ nombre: '', itbis: 0, codigo: '' }],
    getOperarios: [{ usuario: '' }],
    getTerminales: [
      {
        terminal: '',
        nombre: ''
        
      }
    ],
    getClientes: { nombre: '', rnc: '' },
    tiposFacturas: { tipos: [{ nombre: '', tipo: 0 }] },
    RncEmpresa: { rnc: '', nombre: '' },
    Monto: 0,
    Forma_de_Pago: [{ nombre: '', value: 0 }],
    Fecha: new Date(),
    Detalle: ''
  } */

  const ValuesFiltros: FacturaType = {
    nombreProductos: '',
    codigoProductos: '',
    itbis: 0,
    operarios: '',
    idTerminales: '',
    nombreTerminales: '',
    nombreClientes: '',
    rncCliente: '',
    idTiposFacturas: 0,
    nombreTiposFacturas: '',
    rncEmpresa: '',
    nombreRncEmpresa: '',
    monto: 0,
    id_Forma_de_Pago: 0,
    nombre_Forma_de_Pago: '',
    fecha: new Date(),
    detalle: ''
  }

  const [postData, setPostData] = useState<FacturaType>(ValuesFiltros)

  const [data, Setdata] = useState<FindCredencialesType>({ credenciales: [{ nombre: '' }] })

  const [dataFiltro, setDataFiltro] = useState(...[Filtros as FacturaType])

  const [tipoMoneda, setTipoMoneda] = useState<string>('RD')
  const [tipoCambio, setTipoCambio] = useState<number | null>(null)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  useEffect(() => {
    setDataFiltro(Filtros as FacturaType)
  }, [Filtros, setDataFiltro])

  const handleClose = () => {
    onClose()
    setCurrentStep(7)
  }

  const handlerSave = async () => {
    const userInfo = localStorage.getItem('Userinfo')
    const parsedUserInfo = userInfo ? JSON.parse(userInfo) : {}
    const empresaId = parsedUserInfo.empresaId

    const params = {
      // string RNC (company identifier)
      rnc: String(postData.rncEmpresa || ''),
      
      // empresaid: integer if available (may be null)
      empresaid: Number(empresaId),
      tipoFactura: Number(postData.idTiposFacturas || 0),
      monto: Number(postData.monto || 0),
      itbis: Number((postData as any).itbis || 0),
      rnc_cliente: String(postData.rncCliente || ''),
      
      // optional date fields - send ISO strings
      date: fecha_emision ? fecha_emision.toISOString() : new Date().toISOString(),
      codigoProducto: String(postData.codigoProductos || ''),
      terminal: String(postData.idTerminales || ''),
      operario: String(postData.operarios || ''),
      concepto: String(postData.detalle || ''),
      formapago: String(postData.id_Forma_de_Pago || ''),
      fechaEmision: fecha_emision ? fecha_emision.toISOString() : null,
      tipoMoneda: tipoMoneda || 'RD',
      tipoCambio: tipoMoneda === 'USD' ? (tipoCambio !== null ? Number(tipoCambio) : null) : null
    }

    try {
      const response = await PostFactura(params)

      const apiMessage =
        response?.response?.Message || response?.message || response?.Message || response?.error || response?.errors?.[0]?.message || 'Factura creada correctamente'

      const isError = response?.status === false || response?.success === false || !!response?.response?.Message  || !!response?.error

      setAlert({ message: apiMessage, severity: isError ? 'error' : 'success' })

      if (!isError) {
        setTimeout(() => {
          handleClose()
        }, 1500)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      
      setAlert({ message, severity: 'error' })
    } finally {
      setTimeout(() => {
        setAlert(null)
      }, 5000)
    }
  }

  const handlerFindRnc = async () => {
    const response = await FindCredenciales(postData.rncCliente)

    Setdata(...[response as FindCredencialesType])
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
      <Dialog onClose={handleClose} open={open} fullWidth={true} maxWidth={'lg'}>
        <DialogTitle align='center'>
          <Typography variant='h3' component='span'>
            Crear Factura
          </Typography>
          <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent className='step-7'>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={8} marginTop={3} marginLeft={10}>
              <Grid item xs={12} sm={8} md={6} lg={6}>

                <DropDownSucursales
                  titulo='Compañia'
                  FiltroData={dataFiltro.sucursales || [{}]}
                  onChange={(e) => {
                    setPostData({
                      ...postData,
                      rncEmpresa: (e)
                    })
                  }}
                />

              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={5}>
                <TextField
                  select
                  label={'Tipo de NCF'}
                  className={'is-[500px]'}
                  onChange={e =>
                    setPostData({
                      ...postData,
                      idTiposFacturas: Number(e.target.value)
                    })}
                >
                  {dataFiltro.tiposFacturas?.tipos.map(x => (
                    <MenuItem value={x.tipo} key={x.tipo}>
                      {x.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={4}>
                <TextField
                  select
                  label={'Producto'}
                  className={'is-[315px]'}
                  onChange={e => setPostData({ ...postData, codigoProductos: e.target.value })}
                >
                  {dataFiltro.productos?.map(x => (
                    <MenuItem value={x.codigo} key={x.codigo}>
                      {x.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={4}>
                <TextField
                  select
                  label={'Usuario'}
                  className={'is-[315px]'}
                  onChange={e =>
                    setPostData({
                      ...postData,
                      operarios: e.target.value
                    })
                  }
                >
                  {dataFiltro.getOperarios?.map(x => (
                    <MenuItem value={x.usuario} key={x.usuario}>
                      {x.usuario}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={3}>
                <TextField
                  select
                  label={'Terminal'}
                  className={'is-[320px]'}
                  onChange={e =>
                    setPostData({
                      ...postData,
                      idTerminales: e.target.value
                    })
                  }
                >
                  {dataFiltro.getTerminales?.map(x => (
                    <MenuItem value={x.terminal} key={x.terminal}>
                      {x.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={4}>
                <TextField
                  label={'RNC\\Cédula:'}
                  className={'is-[310px]'}
                  onChange={e =>
                    setPostData({
                      ...postData,
                      rncCliente: e.target.value
                    })
                  }
                ></TextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={2.7}>
                <Button
                  variant='contained'
                  startIcon={<i className='tabler-search' />}
                  className='is-full sm:is-auto'
                  style={{ height: '55px' }}
                  onClick={handlerFindRnc}
                >
                  Buscar RNC\Cédula
                </Button>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={4}>
                <TextField
                  label={'Nombre:'}
                  className={'is-[435px]'}
                  value={String(data.credenciales.map(x => x.nombre)) || ''}
                  onChange={e => {
                    Setdata({ credenciales: [{ nombre: e.target.value }] })
                  }}
                ></TextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={4}>
                <TextField
                  type='Number'
                  label={'Monto:'}
                  className={'is-[315px]'}
                  onChange={e => setPostData({ ...postData, monto: Number(e.target.value) })}
                ></TextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={4}>
                <TextField
                  select
                  label={'Forma de Pago:'}
                  className={'is-[315px]'}
                  onChange={e => setPostData({ ...postData, id_Forma_de_Pago: Number(e.target.value) })}
                >
                  <MenuItem value={1} key={1}>
                    {'Efectivo'}
                  </MenuItem>

                  <MenuItem value={2} key={2}>
                    {'Cheque/Transferencia/Depósito'}
                  </MenuItem>

                  <MenuItem value={3} key={3}>
                    {'Tarjeta Débito/Crédito'}
                  </MenuItem>

                  <MenuItem value={4} key={4}>
                    {'Venta a Crédito'}
                  </MenuItem>

                  <MenuItem value={5} key={5}>
                    {'Nota de Crédito'}
                  </MenuItem>

                  <MenuItem value={6} key={6}>
                    {'MIXTO'}
                  </MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3}>
                <TextField
                  select
                  label={'Tipo Moneda'}
                  className={'is-[200px]'}
                  value={tipoMoneda}
                  onChange={e => setTipoMoneda(String(e.target.value))}
                >
                  <MenuItem value={'RD'} key={'RD'}>
                    RD
                  </MenuItem>
                  <MenuItem value={'USD'} key={'USD'}>
                    USD
                  </MenuItem>
                </TextField>
              </Grid>

              {tipoMoneda === 'USD' && (
                <Grid item xs={12} sm={8} md={6} lg={3}>
                  <TextField
                    type='number'
                    label={'Tipo Cambio'}
                    inputProps={{ step: 'any' }}
                    className={'is-[200px]'}
                    value={tipoCambio !== null ? String(tipoCambio) : ''}
                    onChange={e => setTipoCambio(e.target.value === '' ? null : parseFloat(e.target.value))}
                  />
                </Grid>
              )}

              <Grid item xs={12} sm={8} md={6} lg={4}>
                <AppReactDatepicker
                  boxProps={{ className: 'is-full' }}
                  selected={fecha}
                  className='min-is-[318px]'
                  dateFormat={'yyyy-MM-dd'}
                  onChange={(date: Date) => setdateDesde(date)}
                  customInput={<TextField label='Fecha' />}
                />
              </Grid>
              
              <Grid item xs={12} sm={8} md={6} lg={4}>
                <AppReactDatepicker
                  boxProps={{ className: 'is-full' }}
                  selected={fecha_emision}
                  className='min-is-[318px]'
                  dateFormat={'dd-MM-yyyy'}
                  onChange={(date: Date) => setdateEmision(date)}
                  customInput={<TextField label='Fecha emision' />}
                />
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={10}>
                <TextField
                  label={'Detalle:'}
                  style={{ height: 10, width: 1025 }}
                  onChange={e => setPostData({ ...postData, detalle: e.target.value })}
                ></TextField>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={2} marginTop={10} marginLeft={80}>
                <Button onClick={handlerSave} variant='contained' className='is-full sm:is-auto'>
                  Guardar
                </Button>
              </Grid>

              <Grid item xs={12} sm={8} md={6} lg={3.7} marginTop={10}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Cancelar
                </Button>
              </Grid>

              <Grid></Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCreateFactura
