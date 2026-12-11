'use client'

import { useEffect, useRef, useState } from 'react'

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  InputAdornment,
  MenuItem,
  Tooltip,
  Typography
} from '@mui/material'
import { useTour } from '@reactour/tour'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@/@core/components/mui/TextField'
import type { FacturaType } from '@/types/apps/Comprobantes/CreacionFacturas'
import DialogCloseButton from '../utils/DialogCloseButton'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { FindCredenciales, PostFactura } from '@/libs/ComprobantesApi/ComprobantesRequest'
import { DropDownSucursales } from './DropDownSucursales'

type Prop = {
  open: boolean
  onClose: () => void
  Filtros: any
  onSuccess?: () => void
}

type FindCredencialesType = {
  credenciales: { nombre?: string }[]
}

const sectionCardClass =
  'rounded-xl border border-[var(--mui-palette-divider)] bg-[var(--mui-palette-action-hover)] p-4'

const DialogCreateFactura = ({ open, onClose, Filtros, onSuccess }: Prop) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 6) {
      setCurrentStep(6)
    }
  })

  const [fecha, setdateDesde] = useState<Date>(new Date())
  const [fecha_emision, setdateEmision] = useState<Date>(new Date())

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
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const savingRef = useRef<boolean>(false)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    setDataFiltro(Filtros as FacturaType)
  }, [Filtros, setDataFiltro])

  useEffect(() => {
    if (!open) {
      savingRef.current = false
      setIsSaving(false)
    }
  }, [open])

  const handleClose = () => {
    if (savingRef.current) return
    onClose()
    setCurrentStep(7)
  }

  const handlerSave = async () => {
    if (savingRef.current) return

    savingRef.current = true
    setIsSaving(true)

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
        response?.response?.Message ||
        response?.message ||
        response?.Message ||
        response?.error ||
        response?.errors?.[0]?.message ||
        'Factura creada correctamente'

      const isError =
        response?.status === false || response?.success === false || !!response?.response?.Message || !!response?.error

      setAlert({ message: apiMessage, severity: isError ? 'error' : 'success' })

      if (!isError) {
        onSuccess?.()
        setTimeout(() => {
          savingRef.current = false
          setIsSaving(false)
          onClose()
          setCurrentStep(7)
        }, 1500)
      } else {
        savingRef.current = false
        setIsSaving(false)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)

      setAlert({ message, severity: 'error' })
      savingRef.current = false
      setIsSaving(false)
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

      <Dialog
        onClose={handleClose}
        open={open}
        fullWidth
        maxWidth='md'
        sx={{
          '& .MuiDialog-paper': {
            overflow: 'visible',
            borderRadius: 3
          }
        }}
      >
        <DialogCloseButton onClick={handleClose} disabled={isSaving} disableRipple>
          <i className='tabler-x' />
        </DialogCloseButton>

        <DialogTitle className='flex flex-col items-center text-center pt-6 pb-3 px-6'>
          <CustomAvatar skin='light' color='primary' variant='rounded' size={44} className='rounded-xl mb-2'>
            <i className='tabler-file-text text-2xl' />
          </CustomAvatar>
          <Typography variant='h4' component='span' className='font-bold'>
            Crear Factura
          </Typography>
          <Typography variant='body2' color='text.secondary' className='mt-1'>
            Completa la información para generar una nueva factura
          </Typography>
        </DialogTitle>

        <DialogContent className='step-7 px-6 pb-4 pt-2'>
          <div className='flex flex-col gap-4'>
            {/* Datos generales */}
            <Box className={sectionCardClass}>
              <div className='flex items-center gap-2 mb-3'>
                <i className='tabler-building text-[18px] text-primary' />
                <Typography variant='subtitle2' className='font-semibold' color='text.primary'>
                  Datos generales
                </Typography>
              </div>
              <Grid container spacing={3}>
                <Grid
                  item
                  xs={12}
                  md={6}
                  sx={{
                    '& .MuiFormControl-root': {
                      width: '100%',
                      minWidth: 0
                    }
                  }}
                >
                  <DropDownSucursales
                    titulo='Compañía'
                    FiltroData={dataFiltro.sucursales || [{}]}
                    onChange={e => {
                      setPostData({
                        ...postData,
                        rncEmpresa: e
                      })
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Tipo de NCF'
                    value={postData.idTiposFacturas ? String(postData.idTiposFacturas) : ''}
                    SelectProps={{ displayEmpty: true }}
                    onChange={e =>
                      setPostData({
                        ...postData,
                        idTiposFacturas: Number(e.target.value)
                      })
                    }
                  >
                    <MenuItem value='' disabled>
                      <Typography variant='body2' color='text.disabled'>
                        Selecciona el tipo de NCF
                      </Typography>
                    </MenuItem>
                    {dataFiltro.tiposFacturas?.tipos.map(x => (
                      <MenuItem value={String(x.tipo)} key={x.tipo}>
                        {x.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
              </Grid>
            </Box>

            {/* Facturación */}
            <Box className={sectionCardClass}>
              <div className='flex items-center gap-2 mb-3'>
                <i className='tabler-box text-[18px] text-primary' />
                <Typography variant='subtitle2' className='font-semibold' color='text.primary'>
                  Facturación
                </Typography>
              </div>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Producto'
                    value={postData.codigoProductos || ''}
                    SelectProps={{ displayEmpty: true }}
                    onChange={e => setPostData({ ...postData, codigoProductos: e.target.value })}
                  >
                    <MenuItem value='' disabled>
                      <Typography variant='body2' color='text.disabled'>
                        Selecciona un producto
                      </Typography>
                    </MenuItem>
                    {dataFiltro.productos?.map(x => (
                      <MenuItem value={x.codigo} key={x.codigo}>
                        {x.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={12} md={4}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Usuario'
                    value={postData.operarios || ''}
                    SelectProps={{ displayEmpty: true }}
                    onChange={e =>
                      setPostData({
                        ...postData,
                        operarios: e.target.value
                      })
                    }
                  >
                    <MenuItem value='' disabled>
                      <Typography variant='body2' color='text.disabled'>
                        Selecciona un usuario
                      </Typography>
                    </MenuItem>
                    {dataFiltro.getOperarios?.map(x => (
                      <MenuItem value={x.usuario} key={x.usuario}>
                        {x.usuario}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={12} md={4}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Terminal'
                    value={postData.idTerminales || ''}
                    SelectProps={{ displayEmpty: true }}
                    onChange={e =>
                      setPostData({
                        ...postData,
                        idTerminales: e.target.value
                      })
                    }
                  >
                    <MenuItem value='' disabled>
                      <Typography variant='body2' color='text.disabled'>
                        Selecciona una terminal
                      </Typography>
                    </MenuItem>
                    {dataFiltro.getTerminales?.map(x => (
                      <MenuItem value={x.terminal} key={x.terminal}>
                        {x.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <div className='flex items-end gap-2'>
                    <CustomTextField
                      fullWidth
                      label='RNC/Cédula'
                      placeholder='RNC o Cédula'
                      value={postData.rncCliente || ''}
                      onChange={e =>
                        setPostData({
                          ...postData,
                          rncCliente: e.target.value
                        })
                      }
                    />
                    <Tooltip title='Buscar RNC/Cédula'>
                      <Button
                        variant='tonal'
                        color='primary'
                        onClick={handlerFindRnc}
                        sx={{
                          minWidth: 38,
                          width: 38,
                          height: 38,
                          p: 0,
                          flexShrink: 0
                        }}
                      >
                        <i className='tabler-search text-[18px]' />
                      </Button>
                    </Tooltip>
                  </div>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <CustomTextField
                    fullWidth
                    label='Nombre'
                    placeholder='Nombre del cliente'
                    value={String(data.credenciales.map(x => x.nombre)) || ''}
                    onChange={e => {
                      Setdata({ credenciales: [{ nombre: e.target.value }] })
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={4} md={2}>
                  <CustomTextField
                    fullWidth
                    type='number'
                    label='Monto'
                    placeholder='0.00'
                    InputProps={{
                      startAdornment: (
                        <InputAdornment
                          position='start'
                          sx={{
                            pr: 1.5,
                            mr: 1,
                            borderRight: '1px solid var(--mui-palette-divider)'
                          }}
                        >
                          <Typography variant='body2' className='font-medium' color='text.secondary'>
                            {tipoMoneda === 'USD' ? 'US$' : 'RD$'}
                          </Typography>
                        </InputAdornment>
                      )
                    }}
                    onChange={e => setPostData({ ...postData, monto: Number(e.target.value) })}
                  />
                </Grid>

                <Grid item xs={12} sm={4} md={2.5}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Forma de Pago'
                    value={postData.id_Forma_de_Pago ? String(postData.id_Forma_de_Pago) : ''}
                    SelectProps={{ displayEmpty: true }}
                    onChange={e => setPostData({ ...postData, id_Forma_de_Pago: Number(e.target.value) })}
                  >
                    <MenuItem value='' disabled>
                      <Typography variant='body2' color='text.disabled'>
                        Selecciona
                      </Typography>
                    </MenuItem>
                    <MenuItem value='1' key={1}>
                      Efectivo
                    </MenuItem>
                    <MenuItem value='2' key={2}>
                      Cheque/Transferencia/Depósito
                    </MenuItem>
                    <MenuItem value='3' key={3}>
                      Tarjeta Débito/Crédito
                    </MenuItem>
                    <MenuItem value='4' key={4}>
                      Venta a Crédito
                    </MenuItem>
                    <MenuItem value='5' key={5}>
                      Nota de Crédito
                    </MenuItem>
                    <MenuItem value='6' key={6}>
                      MIXTO
                    </MenuItem>
                  </CustomTextField>
                </Grid>

                <Grid item xs={12} sm={4} md={1.5}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Tipo Moneda'
                    value={tipoMoneda}
                    onChange={e => setTipoMoneda(String(e.target.value))}
                  >
                    <MenuItem value='RD' key='RD'>
                      RD
                    </MenuItem>
                    <MenuItem value='USD' key='USD'>
                      USD
                    </MenuItem>
                  </CustomTextField>
                </Grid>

                {tipoMoneda === 'USD' && (
                  <Grid item xs={12} sm={4} md={3}>
                    <CustomTextField
                      fullWidth
                      type='number'
                      label='Tipo Cambio'
                      placeholder='0.00'
                      inputProps={{ step: 'any' }}
                      value={tipoCambio !== null ? String(tipoCambio) : ''}
                      onChange={e => setTipoCambio(e.target.value === '' ? null : parseFloat(e.target.value))}
                    />
                  </Grid>
                )}
              </Grid>
            </Box>

            {/* Fechas */}
            <Box className={sectionCardClass}>
              <div className='flex items-center gap-2 mb-3'>
                <i className='tabler-calendar text-[18px] text-primary' />
                <Typography variant='subtitle2' className='font-semibold' color='text.primary'>
                  Fechas
                </Typography>
              </div>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={4}>
                  <AppReactDatepicker
                    boxProps={{ className: 'is-full' }}
                    selected={fecha}
                    dateFormat='yyyy-MM-dd'
                    onChange={(date: Date) => setdateDesde(date)}
                    customInput={
                      <CustomTextField
                        fullWidth
                        label='Fecha'
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='tabler-calendar text-[18px] text-textSecondary' />
                            </InputAdornment>
                          )
                        }}
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <AppReactDatepicker
                    boxProps={{ className: 'is-full' }}
                    selected={fecha_emision}
                    dateFormat='dd-MM-yyyy'
                    onChange={(date: Date) => setdateEmision(date)}
                    customInput={
                      <CustomTextField
                        fullWidth
                        label='Fecha emisión'
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='tabler-calendar text-[18px] text-textSecondary' />
                            </InputAdornment>
                          )
                        }}
                      />
                    }
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Detalles */}
            <Box className={sectionCardClass}>
              <div className='flex items-center gap-2 mb-3'>
                <i className='tabler-file-description text-[18px] text-primary' />
                <Typography variant='subtitle2' className='font-semibold' color='text.primary'>
                  Detalles
                </Typography>
              </div>
              <CustomTextField
                fullWidth
                multiline
                minRows={2}
                placeholder='Información adicional (opcional)'
                value={postData.detalle || ''}
                onChange={e => setPostData({ ...postData, detalle: e.target.value })}
              />
            </Box>
          </div>
        </DialogContent>

        <DialogActions className='px-6 pt-2 pb-5 flex justify-end gap-3'>
          <Button onClick={handleClose} variant='outlined' color='secondary' disabled={isSaving}>
            Cancelar
          </Button>
          <Button
            onClick={handlerSave}
            variant='contained'
            disabled={isSaving}
            startIcon={
              isSaving ? <CircularProgress size={16} color='inherit' /> : <i className='tabler-check text-[18px]' />
            }
          >
            {isSaving ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default DialogCreateFactura
