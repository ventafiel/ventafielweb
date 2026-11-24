import Typography from '@mui/material/Typography'
import { CircularProgress, Grid, MenuItem } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import BranchDeliverySettings from './BranchDeliverySettings'
import { useState, useEffect, useRef } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { GetBranchByBranchID, UpdateSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { getPaymentMethods, type PaymentMethod } from '@/libs/Ecommerce/PaymentMethodsRequest'
import BranchLocationMap from '@/components/MyCompanyComponets/Sucursales/BranchLocationMap'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'
import Alert from '@mui/material/Alert'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'

interface Country {
  countryId: number
  country: string
  countryCode: string
}

type Prop = {
  open: boolean
  showPaymentMethods: boolean
  onClose: () => void
  Refrescardata: () => void
  dataTable: SucursalesTypes
}

function firstDefined(source: Record<string, any>, keys: string[]) {
  for (const key of keys) {
    if (source?.[key] !== undefined && source?.[key] !== null && source?.[key] !== '') return source[key]
  }

  return undefined
}

function toBool(value: unknown) {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value === 1

  if (typeof value === 'string') {
    return ['1', 'true', 'si', 'sí', 'yes', 's', 'y'].includes(value.trim().toLowerCase())
  }

  return false
}

function resolveBranchId(row?: Partial<SucursalesTypes> | null) {
  if (!row) return undefined

  const value = row.branchId ?? row.branchid ?? row.sucursalid ?? row.empresaid
  const id = Number(value)

  return Number.isFinite(id) && id > 0 ? id : undefined
}

function unwrapBranch(response: any) {
  if (!response || typeof response !== 'object') return null
  if (Array.isArray(response)) return response[0] ?? null

  for (const key of ['data', 'result', 'branch', 'sucursal', 'Data', 'Result']) {
    const value = response[key]

    if (Array.isArray(value)) return value[0] ?? null
    if (value && typeof value === 'object') return value
  }

  return response
}

function applyBranch(current: SucursalesTypes, branch?: Record<string, any> | null): SucursalesTypes {
  const next = { ...current }

  if (!branch) return next

  const assignText = (field: keyof SucursalesTypes, keys: string[]) => {
    const value = firstDefined(branch, keys)

    if (value !== undefined) (next as any)[field] = String(value)
  }

  const assignId = (field: keyof SucursalesTypes, keys: string[]) => {
    const value = firstDefined(branch, keys)

    if (value === undefined || Number.isNaN(Number(value))) return
    ;(next as any)[field] = String(value)
  }

  assignText('nombre', ['nombre', 'Nombre', 'name', 'Name'])
  assignText('rnc', ['rnc', 'Rnc', 'nuevornc'])
  assignText('direccion1', ['direccion1', 'Direccion1', 'direccion', 'Direccion', 'address1', 'Address1'])
  assignText('direccion2', ['direccion2', 'Direccion2', 'address2', 'Address2'])
  assignText('direccion3', ['direccion3', 'Direccion3', 'telefono', 'Telefono', 'phone', 'Phone'])
  assignId('paisid', ['paisid', 'PaisId', 'pais', 'Pais', 'countryCode', 'CountryCode'])
  assignId('estadoid', ['estadoid', 'EstadoId', 'estado', 'Estado', 'stateCode', 'StateCode'])
  assignId('ciudadid', ['ciudadid', 'CiudadId', 'ciudad', 'Ciudad', 'cityId', 'CityId'])
  assignId('companyId', ['companyId', 'CompanyId'])

  const paymentKey = ['paymentId', 'PaymentId'].find(key => Object.hasOwnProperty.call(branch, key))

  if (paymentKey) {
    const paymentId = Number(branch[paymentKey])

    next.paymentId = Number.isInteger(paymentId) && paymentId > 0 ? paymentId : null
  }
  assignText('latitud', ['latitud', 'Latitud', 'latitude', 'Latitude', 'lat', 'Lat'])
  assignText('longitud', ['longitud', 'Longitud', 'longitude', 'Longitude', 'lng', 'Lng', 'lon', 'Lon'])

  const speedy = firstDefined(branch, [
    'hasSpeedy',
    'HasSpeedy',
    'activarSpeedy',
    'ActivarSpeedy',
    'speedy',
    'Speedy',
    'isSpeedy',
    'IsSpeedy'
  ])

  if (speedy !== undefined) next.activarSpeedy = toBool(speedy)

  const pedidoYa = firstDefined(branch, [
    'hasPedidoYa',
    'HasPedidoYa',
    'activarPedidoYa',
    'ActivarPedidoYa',
    'pedidoYa',
    'PedidoYa',
    'pedidosYa',
    'PedidosYa',
    'isPedidoYa',
    'IsPedidoYa'
  ])

  if (pedidoYa !== undefined) next.activarPedidoYa = toBool(pedidoYa)

  const pedidoYaProd = firstDefined(branch, [
    'hasPedidoYaProd',
    'HasPedidoYaProd',
    'isPedidoYaProd',
    'IsPedidoYaProd',
    'usarPedidoYaProd',
    'UsarPedidoYaProd'
  ])

  if (pedidoYaProd !== undefined) next.hasPedidoYaProd = toBool(pedidoYaProd)

  const speedyPro = firstDefined(branch, [
    'hasSpeedyPro',
    'HasSpeedyPro',
    'isSpeedyPro',
    'IsSpeedyPro',
    'speedyPro',
    'SpeedyPro',
    'hasSpeedyProd',
    'HasSpeedyProd'
  ])

  if (speedyPro !== undefined) next.hasSpeedyPro = toBool(speedyPro)

  assignText('tokenSpeedy', [
    'tokenSpeedy',
    'TokenSpeedy',
    'speedyToken',
    'SpeedyToken',
    'token_speedy'
  ])

  // Acepta el nombre del DTO y el de la columna al recuperar el token para editar.
  assignText('tokenPedidoYa', ['tokenPedidoYa', 'TokenPedidoYa', 'tokenPedidosYa', 'TokenPedidosYa'])

  return next
}

const ModificarSucursales = ({ open, onClose, dataTable, Refrescardata, showPaymentMethods }: Prop) => {
  const { setCurrentStep, currentStep } = useTour()
  const params = useParams()
  const textos = TraduccionPages(params)
  const dialogTextos = textos!.Empresa.EmpresaSubMenu.DialogSucursal
  const empresaTextos = textos!.Empresa.EmpresaSubMenu.LabelsEmpresa

  const [data, setData] = useState<SucursalesTypes>(() => applyBranch(dataTable, dataTable))
  const [loadedBranchId, setLoadedBranchId] = useState<number | null>(null)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(false)
  const [paymentMethodsError, setPaymentMethodsError] = useState('')
  const [estadoOptions, setEstadoOptions] = useState<any[]>([])
  const [ciudadOptions, setCiudadOptions] = useState<any[]>([])
  const countryRequest = UseFidelizacionRequestApi(getAllCountries)
  const countryOptions = (Array.isArray(countryRequest.data) ? countryRequest.data : []) as Country[]
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSubmittingRef = useRef(false)

  const branchId = open ? resolveBranchId(dataTable) : undefined
  const loadingBranch = Boolean(branchId) && loadedBranchId !== branchId
  const companyId = Number(data.companyId)
  const selectedPaymentId = Number(data.paymentId)
  const paymentValue = paymentMethods.some(method => method.id === selectedPaymentId) ? selectedPaymentId : ''

  useEffect(() => {
    if (open && currentStep < 19) {
      setCurrentStep(19)
    }
  }, [open, currentStep, setCurrentStep])

  const handleClose = () => {
    if (isSubmittingRef.current) return

    onClose()
    setCurrentStep(20)
  }

  const handleInputChange = (field: keyof SucursalesTypes, value: string | number | boolean) => {
    setData(prevData => {
      const updated = {
        ...prevData,
        [field]: value
      }

      if (field === 'activarPedidoYa' && !value) {
        updated.hasPedidoYaProd = false
      }

      if (field === 'activarSpeedy' && !value) {
        updated.hasSpeedyPro = false
      }

      return updated
    })
  }

  useEffect(() => {
    if (!open || !dataTable) return

    let cancelled = false
    const selectedBranchId = resolveBranchId(dataTable)

    setLoadedBranchId(null)
    setData(applyBranch(dataTable, dataTable))

    if (!selectedBranchId) {
      setLoadedBranchId(null)

      return
    }

    GetBranchByBranchID(selectedBranchId)
      .then(response => {
        if (cancelled) return

        const branch = unwrapBranch(response)

        if (branch && typeof branch === 'object') {
          setData(current => applyBranch(current ?? dataTable, branch))
        }
      })
      .catch(error => {
        if (cancelled) return

        setAlert({
          message: error instanceof Error ? error.message : 'No se pudo consultar la sucursal',
          severity: 'error'
        })
      })
      .finally(() => {
        if (!cancelled) setLoadedBranchId(selectedBranchId)
      })

    return () => {
      cancelled = true
    }
  }, [open, dataTable])

  useEffect(() => {
    setPaymentMethods([])
    setPaymentMethodsError('')
    setPaymentMethodsLoading(false)

    if (!open || !showPaymentMethods || loadingBranch || !Number.isInteger(companyId) || companyId <= 0) return

    const controller = new AbortController()

    setPaymentMethodsLoading(true)
    getPaymentMethods(companyId, controller.signal)
      .then(methods => {
        if (!controller.signal.aborted) setPaymentMethods(methods)
      })
      .catch(() => {
        if (!controller.signal.aborted) setPaymentMethodsError('No se pudieron cargar los métodos de pago')
      })
      .finally(() => {
        if (!controller.signal.aborted) setPaymentMethodsLoading(false)
      })

    return () => controller.abort()
  }, [open, showPaymentMethods, branchId, loadingBranch, companyId])

  useEffect(() => {
    getAllCities(data?.paisid)
      .then(result => {
        setCiudadOptions(Array.isArray(result) ? result : [])
      })
      .catch(error => {
        console.error('Error fetching cities:', error)
      })

    getAllStates(data?.paisid)
      .then(result => {
        setEstadoOptions(Array.isArray(result) ? result : [])
      })
      .catch(error => {
        console.error('Error fetching states:', error)
        setEstadoOptions([])
      })
  }, [data?.paisid])

  const handlesModifeSucursales = (data: any) => {
    if (isSubmittingRef.current) return

    isSubmittingRef.current = true
    setIsSubmitting(true)

    UpdateSucursal({ ...data, paymentId: showPaymentMethods ? data.paymentId : undefined })
      .then(response => {
        setAlert({ message: response, severity: 'success' })
        Refrescardata?.()
        isSubmittingRef.current = false
        setIsSubmitting(false)
        onClose()
        setCurrentStep(20)
      })
      .catch(error => {
        isSubmittingRef.current = false
        setIsSubmitting(false)
        setAlert({ message: error instanceof Error ? error.message : String(error), severity: 'error' })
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
            {dialogTextos.tituloModificar}
          </Typography>

          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent sx={{ overflowY: 'auto', maxHeight: '75vh' }}>
          {loadingBranch ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
              <CircularProgress size={28} />
            </div>
          ) : null}
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6 step-20'>
            <Grid container spacing={6}>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={dialogTextos.rnc}
                  fullWidth
                  disabled
                  value={data?.rnc}
                  onChange={e => handleInputChange('rnc', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={8}>
                <CustomTextField
                  label={dialogTextos.nombre}
                  fullWidth
                  placeholder='Ej: Sucursal Centro'
                  value={data?.nombre}
                  onChange={e => handleInputChange('nombre', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={dialogTextos.texto1}
                  fullWidth
                  placeholder='Ej: Calle Independencia No. 123'
                  value={data?.direccion1}
                  onChange={e => handleInputChange('direccion1', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={dialogTextos.texto2}
                  fullWidth
                  placeholder='Ej: Edif. 5, Piso 2'
                  value={data?.direccion2}
                  onChange={e => handleInputChange('direccion2', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={dialogTextos.texto3}
                  fullWidth
                  placeholder='Ej: 809-000-0000'
                  value={data?.direccion3}
                  onChange={e => handleInputChange('direccion3', e.target.value)}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={empresaTextos.pais}
                  select
                  fullWidth
                  id='select-country'
                  variant='outlined'
                  value={data?.paisid}
                  onChange={e => handleInputChange('paisid', String(e.target.value))}
                  SelectProps={{ displayEmpty: true }}
                >
                  {countryOptions.map(option => (
                    <MenuItem key={option.countryId} value={option.countryId}>
                      {option.country}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={empresaTextos.Estado}
                  select
                  fullWidth
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={Number(data?.estadoid)}
                  onChange={e => handleInputChange('estadoid', String(e.target.value))}
                >
                  {estadoOptions?.map(option => (
                    <MenuItem key={option.regionId} value={option.regionId}>
                      {option.region}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={empresaTextos.Ciudad}
                  select
                  fullWidth
                  name='City'
                  variant='outlined'
                  value={Number(data?.ciudadid)}
                  onChange={e => handleInputChange('ciudadid', String(e.target.value))}
                >
                  {ciudadOptions.map(option => (
                    <MenuItem key={option.cityId} value={option.cityId}>
                      {option.city}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>

              <Grid item xs={6}>
                <CustomTextField
                  label='Latitud'
                  fullWidth
                  value={data?.latitud || ''}
                  onChange={e => handleInputChange('latitud', e.target.value)}
                  placeholder='18.4695521'
                />
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  label='Longitud'
                  fullWidth
                  value={data?.longitud || ''}
                  onChange={e => handleInputChange('longitud', e.target.value)}
                  placeholder='-69.8116203999998'
                />
              </Grid>
              {showPaymentMethods && (
                <Grid item xs={12} sm={6}>
                  <CustomTextField
                    id='branch-payment-method'
                    label='Método de pago'
                    select
                    fullWidth
                    disabled={loadingBranch || paymentMethodsLoading || isSubmitting || paymentMethods.length === 0}
                    error={Boolean(paymentMethodsError)}
                    helperText={paymentMethodsError}
                    value={paymentValue}
                    onChange={e => handleInputChange('paymentId', e.target.value === '' ? '' : Number(e.target.value))}
                  >
                    <MenuItem value='' aria-label='Sin método de pago'>
                      &nbsp;
                    </MenuItem>
                    {paymentMethods.map(method => (
                      <MenuItem key={method.id} value={method.id}>
                        {method.name}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
              )}
              <BranchDeliverySettings data={data} onChange={handleInputChange} />
              <Grid item xs={12}>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                  Haz clic en el mapa o arrastra el pin para tomar la latitud y la longitud.
                </Typography>
                <BranchLocationMap
                  open={open && !loadingBranch}
                  lat={data?.latitud}
                  lng={data?.longitud}
                  onChange={(latitud, longitud) => {
                    setData(prevData => ({
                      ...prevData,
                      latitud: String(latitud),
                      longitud: String(longitud)
                    }))
                  }}
                />
              </Grid>
              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  {dialogTextos.boton2}
                </Button>
                <Button
                  onClick={() => {
                    handlesModifeSucursales(data)
                  }}
                  variant='tonal'
                  disabled={isSubmitting || loadingBranch}
                >
                  {dialogTextos.boton1}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ModificarSucursales
