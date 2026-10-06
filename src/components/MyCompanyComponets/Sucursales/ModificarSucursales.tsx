import Typography from '@mui/material/Typography'
import { Grid, MenuItem } from '@mui/material'
import CardContent from '@mui/material/CardContent'
import { useState, useEffect, useRef } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { UpdateSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'
import Alert from '@mui/material/Alert'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import Swal from 'sweetalert2'

interface Country {
  countryId: number
  country: string
  countryCode: string
}

type Prop = {
  open: boolean
  onClose: () => void
  Refrescardata: () => void
  dataTable: SucursalesTypes
}

type SucursalCoordinates = {
  latitud: string
  longitud: string
}

const SUCURSAL_COORDINATES_STORAGE_KEY = 'sucursalCoordinates'

const getValueByPossibleKeys = (source: Record<string, unknown> | undefined, keys: string[]) => {
  if (!source) return ''

  const foundKey = keys.find(key => {
    const value = source[key]

    return value !== undefined && value !== null && String(value).trim() !== ''
  })

  const value = foundKey ? source[foundKey] : ''

  return value === undefined || value === null ? '' : String(value)
}

const getSucursalCoordinateKey = (dataTable: Partial<SucursalesTypes> | undefined) => {
  if (!dataTable) return ''

  return String(dataTable.rnc || dataTable.empresaid || '')
}

const getStoredSucursalCoordinates = (dataTable: Partial<SucursalesTypes> | undefined): SucursalCoordinates => {
  const key = getSucursalCoordinateKey(dataTable)

  if (!key) return { latitud: '', longitud: '' }

  try {
    const storedCoordinates = JSON.parse(localStorage.getItem(SUCURSAL_COORDINATES_STORAGE_KEY) || '{}')

    return storedCoordinates[key] || { latitud: '', longitud: '' }
  } catch {
    return { latitud: '', longitud: '' }
  }
}

const saveStoredSucursalCoordinates = (dataTable: Partial<SucursalesTypes>) => {
  const key = getSucursalCoordinateKey(dataTable)

  if (!key) return

  try {
    const storedCoordinates = JSON.parse(localStorage.getItem(SUCURSAL_COORDINATES_STORAGE_KEY) || '{}')

    localStorage.setItem(
      SUCURSAL_COORDINATES_STORAGE_KEY,
      JSON.stringify({
        ...storedCoordinates,
        [key]: {
          latitud: String(dataTable.latitud || ''),
          longitud: String(dataTable.longitud || '')
        }
      })
    )
  } catch {
    // Mantiene el guardado normal aunque localStorage no este disponible.
  }
}

const normalizeSucursalData = (dataTable: SucursalesTypes | undefined): SucursalesTypes | undefined => {
  if (!dataTable) return dataTable

  const source = dataTable as unknown as Record<string, unknown>
  const storedCoordinates = getStoredSucursalCoordinates(dataTable)

  return {
    ...dataTable,
    latitud:
      getValueByPossibleKeys(source, ['latitud', 'Latitud', 'latitude', 'Latitude', 'lat']) || storedCoordinates.latitud,
    longitud:
      getValueByPossibleKeys(source, ['longitud', 'Longitud', 'longitude', 'Longitude', 'lng', 'lon']) ||
      storedCoordinates.longitud
  }
}

const ModificarSucursales = ({ open, onClose, dataTable, Refrescardata }: Prop) => {
  const { setCurrentStep, currentStep } = useTour()
  const params = useParams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSubmittingRef = useRef(false)

  useEffect(() => {
    if (open && currentStep < 19) {
      setCurrentStep(19)
    }
  })

  const handleClose = () => {
    if (isSubmittingRef.current) return

    onClose()
    setCurrentStep(20)
  }

  const [data, setData] = useState<SucursalesTypes>(normalizeSucursalData(dataTable) ?? ({} as SucursalesTypes))

  const handleInputChange = (field: keyof SucursalesTypes, value: string | number) => {
    if (field === 'paisid') {
      setData(prevData => ({
        ...prevData,
        paisid: String(value),
        estadoid: '',
        ciudadid: ''
      }))
      setEstadoOptions([])
      setCiudadOptions([])

      return
    }

    if (field === 'estadoid') {
      setData(prevData => ({
        ...prevData,
        estadoid: String(value),
        ciudadid: ''
      }))
      setCiudadOptions([])

      return
    }

    setData(prevData => ({
      ...prevData,
      [field]: value
    }))
  }

  useEffect(() => {
    setData(normalizeSucursalData(dataTable) ?? ({} as SucursalesTypes))
  }, [dataTable])

  const [estadoOptions, setEstadoOptions] = useState<any[]>([])
  const [ciudadOptions, setCiudadOptions] = useState<any[]>([])

  const countryOptions = UseFidelizacionRequestApi(getAllCountries).data as Country[]

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    if (!alert) return

    const timeout = setTimeout(() => {
      setAlert(null)
    }, 5000)

    return () => clearTimeout(timeout)
  }, [alert])

  useEffect(() => {
    if (!data?.paisid) {
      setEstadoOptions([])

      return
    }

    getAllStates(data.paisid)
      .then(result => {
        setEstadoOptions(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
        setEstadoOptions([])
      })
  }, [data?.paisid])

  useEffect(() => {
    if (!data?.estadoid) {
      setCiudadOptions([])

      return
    }

    getAllCities(data.estadoid)
      .then(result => {
        setCiudadOptions(result)
      })
      .catch(error => {
        console.error('Error fetching cities:', error)
        setCiudadOptions([])
      })
  }, [data?.estadoid])

  const handlesModifeSucursales = async (data: any) => {
    if (isSubmittingRef.current) return

    isSubmittingRef.current = true
    setCurrentStep(20)
    setIsSubmitting(true)

    try {
      saveStoredSucursalCoordinates(data)

      const response = await UpdateSucursal(data)

      setAlert({ message: response, severity: 'success' })

      Refrescardata()
      onClose()

      await Swal.fire({
        title: 'Confirmacion',
        text: response || 'Sucursal modificada correctamente',
        icon: 'success',
        confirmButtonText: 'Aceptar',
        heightAuto: false
      })

      window.location.reload()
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
            {TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.tituloModificar}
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
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6 step-20'>
            <Grid container spacing={6}>
              <Grid item xs={12} sm={2} md={6} lg={4}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.rnc}
                  fullWidth
                  disabled

                  //placeholder='Enter your email'
                  value={data?.rnc}
                  onChange={e => handleInputChange('rnc', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={8}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.nombre}
                  fullWidth
                  placeholder='Ej: Sucursal Centro'
                  value={data?.nombre}
                  onChange={e => handleInputChange('nombre', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.texto1}
                  fullWidth
                  placeholder='Ej: Calle Independencia No. 123'
                  value={data?.direccion1}
                  onChange={e => handleInputChange('direccion1', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.texto2}
                  fullWidth
                  placeholder='Ej: Edif. 5, Piso 2'
                  value={data?.direccion2}
                  onChange={e => handleInputChange('direccion2', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.texto3}
                  fullWidth
                  placeholder='Ej: 809-000-0000'
                  value={data?.direccion3}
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
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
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
                  label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                  select
                  fullWidth
                  name='City'
                  variant='outlined'

                  //placeholder='City'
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
                    label="Latitud"
                    fullWidth
                    value={data?.latitud || ''}
                    onChange={e => handleInputChange('latitud', e.target.value)}
                    placeholder="18.4695521"
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    label="Longitud"
                    fullWidth
                    value={data?.longitud || ''}
                    onChange={e => handleInputChange('longitud', e.target.value)}
                    placeholder="-69.8116203999998"
                  />
                </Grid>
              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                <Button onClick={handleClose} variant='tonal' color='secondary' disabled={isSubmitting}>
                  {TraduccionPages(params)!.Empresa.EmpresaSubMenu.DialogSucursal.boton2}
                </Button>
                <Button
                  onClick={() => {
                    handlesModifeSucursales(data)
                  }}
                  variant='tonal'
                  disabled={isSubmitting}
                >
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

export default ModificarSucursales
