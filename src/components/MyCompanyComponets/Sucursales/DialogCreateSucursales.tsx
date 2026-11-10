import Typography from '@mui/material/Typography'
import { Checkbox, FormControlLabel, Grid, MenuItem } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState, useEffect, useRef } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { InsertNewSucursal, UltimaSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import Alert from '@mui/material/Alert'
import { useTour } from '@reactour/tour'

type Prop = {
  open: boolean
  Refrescardata: () => void

  onClose: () => void
}
interface Country {
  countryId: number
  country: string
  countryCode: string
  currencyCode : string
}

type Sucursales = {
  empresaid: number
  nombre: string
  nuevornc: string
  realrnc: string
  direccion1: string
  direccion2: string
  direccion3: string
  pais: string
  currencyCode : string
  estado: string
  ciudad: string
  telefono: string
  latitud: string   
  longitud: string   
  activarSpeedy?: boolean
  hasSpeedyPro?: boolean
  tokenSpeedy?: string
  activarPedidoYa?: boolean
  hasPedidoYaProd?: boolean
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

const SUCURSAL_COORDINATES_STORAGE_KEY = 'sucursalCoordinates'

const saveStoredSucursalCoordinates = (data: Partial<Sucursales>) => {
  const key = String(data.nuevornc || '')

  if (!key) return

  try {
    const storedCoordinates = JSON.parse(localStorage.getItem(SUCURSAL_COORDINATES_STORAGE_KEY) || '{}')

    localStorage.setItem(
      SUCURSAL_COORDINATES_STORAGE_KEY,
      JSON.stringify({
        ...storedCoordinates,
        [key]: {
          latitud: String(data.latitud || ''),
          longitud: String(data.longitud || '')
        }
      })
    )
  } catch {
    // Mantiene el guardado normal aunque localStorage no este disponible.
  }
}

const DialogCreateSucursales = ({ open, onClose, Refrescardata }: Prop) => {
  const { setCurrentStep, currentStep } = useTour()
  const params = useParams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSubmittingRef = useRef(false)

  useEffect(() => {
    if (open && currentStep < 16) {
      setCurrentStep(16)
    }
  })

  const Values = JSON.parse(localStorage.getItem('Values')!)

  const handleClose = () => {
    if (isSubmittingRef.current) return

    onClose()
    setCurrentStep(17)
  }

  let ultimoId: MiObjeto | undefined

  // const ultimoId = UseFidelizacionRequestApi(UltimaSucursal, Values.rnc).data as MiObjeto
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

  console.log(ultimoId)
  useEffect(() => {
    setData(prevData => ({
      ...prevData,
      nuevornc: String(idsucursal),
      pais: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].pais : '',
      estado: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].estado : '',
      ciudad: ultimoId && ultimoId.datospais && ultimoId.datospais.length > 0 ? ultimoId.datospais[0].ciudad : ''
    }))
  }, [idsucursal, Values.rnc])

  const [data, setData] = useState<Sucursales>({
    empresaid: Values.empresaId,
    nombre: '',
    nuevornc: '',
    realrnc: Values.rnc,
    direccion1: '',
    direccion2: '',
    direccion3: '',
    pais: '',
    currencyCode: '',
    estado: '',
    ciudad: '',
    telefono: '',
    latitud:'',
    longitud:'',
    activarSpeedy: false,
    hasSpeedyPro: false,
    tokenSpeedy: '',
    activarPedidoYa: false,
    hasPedidoYaProd: false
  })

const handleInputChange = (field: keyof Sucursales, value: string | number | boolean) => {
  if (field === 'pais') {
    // Busca el país seleccionado
    const selectedCountry = countryOptions.find(option => option.countryId === Number(value));
    
    setData(prevData => ({
      ...prevData,
      pais: String(value),
      currencyCode: selectedCountry?.currencyCode || '', 
      estado: '', 
      ciudad: ''
    }));
  } else {
    setData(prevData => {
      const updated = {
        ...prevData,
        [field]: value,
        ...(field === 'estado' && { ciudad: '' })
      };

      if (field === 'activarPedidoYa' && !value) {
        updated.hasPedidoYaProd = false;
      }

      if (field === 'activarSpeedy' && !value) {
        updated.hasSpeedyPro = false;
      }

      return updated;
    });
  }
};

 // const [pais] = useState<number>(68)

 // const [prevPais, setPrevPais] = useState(pais)
  const [estadoOptions, setEstadoOptions] = useState<any[]>([])
  const [ciudadOptions, setCiudadOptions] = useState<any[]>([])

  const countryOptions = UseFidelizacionRequestApi(getAllCountries).data as Country[]

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )


useEffect(() => {
  if (data.estado) {
    getAllCities(data.estado) 
      .then(result => {
        setCiudadOptions(result)
      })
      .catch(error => {
        console.error('Error fetching cities:', error)
        setCiudadOptions([])
      })
  } else {
    setCiudadOptions([])
  }
}, [data.estado])

// UseEffect para estados
useEffect(() => {
  if (data.pais) {
    getAllStates(data.pais)
      .then(result => {
        setEstadoOptions(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
        setEstadoOptions([])
      })
  } else {
    setEstadoOptions([])
  }
}, [data.pais])

 


  const InsertarData = async () => {
    if (isSubmittingRef.current) return

    isSubmittingRef.current = true
    setCurrentStep(17)
    setIsSubmitting(true)

    try {
      saveStoredSucursalCoordinates(data)

      const response = await InsertNewSucursal(data)

      setAlert({ message: response, severity: 'success' })

      Refrescardata()
      isSubmittingRef.current = false
      setIsSubmitting(false)
      onClose()
    } catch (error) {
      setAlert({ message: String(error), severity: 'error' })
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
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
            {TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.tituloCrear}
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
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6 step-17'>
            <Grid container spacing={6}>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  disabled
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.rnc}
                  fullWidth
                  value={data.nuevornc}
                  onChange={e => handleInputChange('nuevornc', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={8}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.nombre}
                  fullWidth
                  value={data.nombre}
                  onChange={e => handleInputChange('nombre', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.texto1}
                  fullWidth
                  value={data.direccion1}
                  onChange={e => handleInputChange('direccion1', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.texto2}
                  fullWidth
                  value={data.direccion2}
                  onChange={e => handleInputChange('direccion2', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.texto3}
                  fullWidth
                  value={data.direccion3}
                  onChange={e => handleInputChange('direccion3', e.target.value)}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.pais}
                  select
                  fullWidth
                  id='select-country'
                  variant='outlined'
                  value={data.pais}
                  onChange={e => handleInputChange('pais', String(e.target.value))}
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
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
                  select
                  fullWidth
                  name='state'
                  variant='outlined'
                  placeholder='State'
                  value={data.estado}
                  onChange={e => handleInputChange('estado', String(e.target.value))}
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
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                  select
                  fullWidth
                  name='City'
                  variant='outlined'
                  placeholder='City'
                  value={data.ciudad}
                  onChange={e => handleInputChange('ciudad', String(e.target.value))}
                >
                  {ciudadOptions.map(option => (
                    <MenuItem key={option.cityId} value={option.cityId}>
                      {option.city}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label='Moneda'
                  select
                  fullWidth
                  value={data.currencyCode}
                  onChange={e => handleInputChange('currencyCode', String(e.target.value))}
                  SelectProps={{ displayEmpty: true }}
                >
                  {countryOptions
                    .map(option => option.currencyCode)
                    .filter((value, index, self) => value && self.indexOf(value) === index) // monedas únicas
                    .map(currency => (
                      <MenuItem key={currency} value={currency}>
                        {currency}
                      </MenuItem>
                    ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label="Latitud"
                  fullWidth
                  value={data.latitud}
                  onChange={e => handleInputChange('latitud', e.target.value)}
                  placeholder="18.4695521"
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label="Longitud"
                  fullWidth
                  value={data.longitud}
                  onChange={e => handleInputChange('longitud', e.target.value)}
                  placeholder="-69.8116203999998"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={Boolean(data.activarSpeedy)}
                      onChange={e => handleInputChange('activarSpeedy', e.target.checked)}
                    />
                  }
                  label='Activar Speedy'
                />
              </Grid>
              {Boolean(data.activarSpeedy) && (
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={Boolean(data.hasSpeedyPro)}
                        onChange={e => handleInputChange('hasSpeedyPro', e.target.checked)}
                      />
                    }
                    label='Usar speedy en produccion'
                  />
                </Grid>
              )}
              {Boolean(data.activarSpeedy) && (
                <Grid item xs={12}>
                  <CustomTextField
                    label='Token de speedy'
                    fullWidth
                    value={data.tokenSpeedy || ''}
                    onChange={e => handleInputChange('tokenSpeedy', e.target.value)}
                    placeholder='Ingresa el token de Speedy'
                  />
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={Boolean(data.activarPedidoYa)}
                      onChange={e => handleInputChange('activarPedidoYa', e.target.checked)}
                    />
                  }
                  label='Activar Pedido Ya'
                />
              </Grid>
              {Boolean(data.activarPedidoYa) && (
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={Boolean(data.hasPedidoYaProd)}
                        onChange={e => handleInputChange('hasPedidoYaProd', e.target.checked)}
                      />
                    }
                    label='Usar Pedidos Ya en producción'
                  />
                </Grid>
              )}
                
              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Button onClick={handleClose} variant='tonal' color='secondary' disabled={isSubmitting}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.boton2}
                </Button>
                <Button onClick={InsertarData} variant='tonal' disabled={isSubmitting}>
                  {isSubmitting ? 'Guardando...' : TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.boton1}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCreateSucursales
