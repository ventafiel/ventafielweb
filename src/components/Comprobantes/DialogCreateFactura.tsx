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
  Typography
} from '@mui/material'
import { useEffect, useState } from 'react'
import DialogCloseButton from '../utils/DialogCloseButton'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { FindCredenciales, PostFactura } from '@/libs/ComprobantesApi/ComprobantesRequest'
import { useTour } from '@reactour/tour'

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

  const [dateDesde, setdateDesde] = useState<Date>(new Date())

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

  useEffect(() => {
    setDataFiltro(Filtros as FacturaType)
  }, [Filtros, setDataFiltro])

  const handleClose = () => {
    onClose()
    setCurrentStep(7)
  }

  const handlerSave = async () => {
    const params = {
      rnc: String(postData.rncEmpresa),
      tipoFactura: Number(postData.idTiposFacturas),
      monto: Number(postData.monto),
      itbis: 0,
      rnc_cliente: String(postData.rncCliente),
      codigoProducto: String(postData.codigoProductos),
      terminal: String(postData.idTerminales),
      operario: String(postData.operarios),
      concepto: String(postData.detalle),
      formapago: String(postData.id_Forma_de_Pago)
    }

    await PostFactura(params)
    window.alert(params)
    handleClose()
  }

  const handlerFindRnc = async () => {
    const response = await FindCredenciales(postData.rncCliente)

    Setdata(...[response as FindCredencialesType])
  }

  return (
    <>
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
                <TextField
                  select label={'Compañia'}
                  className={'is-[500px]'}
                  onChange={e =>
                    setPostData({
                      ...postData,
                      rncEmpresa: (e.target.value)
                    })}
                >
                  {dataFiltro.getCompanies?.map(x => (
                    <MenuItem value={x.rnc} key={x.nombre}>
                      {`${x.nombre}   |   ${x.rnc} `}
                    </MenuItem>
                  ))}

                </TextField>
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

              <Grid item xs={12} sm={8} md={6} lg={4}>
                <AppReactDatepicker
                  boxProps={{ className: 'is-full' }}
                  selected={dateDesde}
                  className='min-is-[318px]'
                  dateFormat={'yyyy-MM-dd'}
                  onChange={(date: Date) => setdateDesde(date)}
                  customInput={<TextField label='Fecha' />}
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
