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
import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { UpdateSucursal } from '@/libs/FidelizacionApi/FidelizacionSucursales'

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
  onClose: () => void
  Refrescardata: () => void
  dataTable: SucursalesTypes
}

const ModificarSucursales = ({ open, onClose, dataTable, Refrescardata }: Prop) => {
  const { setCurrentStep, currentStep } = useTour()

  useEffect(() => {
    if (open && currentStep < 19) {
      setCurrentStep(19)
    }
  })

  const handleClose = () => {
    onClose()
    setCurrentStep(20)
  }

  const [data, setData] = useState<SucursalesTypes>(...[dataTable])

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
    setData(dataTable)
  }, [dataTable])

  const [estadoOptions, setEstadoOptions] = useState<any[]>([])
  const [ciudadOptions, setCiudadOptions] = useState<any[]>([])

  const countryOptions = UseFidelizacionRequestApi(getAllCountries).data as Country[]

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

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

  const handlesModifeSucursales = (data: any) => {
    UpdateSucursal(data)
      .then(response => {
        setAlert({ message: response, severity: 'success' })
        onClose()
      })
      .catch(error => {
        setAlert({ message: error, severity: 'error' })
      })
    setCurrentStep(20)

    window.location.reload()
  }

  setTimeout(() => {
    // if (alert) window.location.reload()
    setAlert(null)
  }, 5000)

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
            {TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.tituloModificar}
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
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.rnc}
                  fullWidth
                  disabled

                  //placeholder='Enter your email'
                  value={data?.rnc}
                  onChange={e => handleInputChange('rnc', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2} md={6} lg={8}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.nombre}
                  fullWidth
                  placeholder='Ej: Sucursal Centro'
                  value={data?.nombre}
                  onChange={e => handleInputChange('nombre', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.texto1}
                  fullWidth
                  placeholder='Ej: Calle Independencia No. 123'
                  value={data?.direccion1}
                  onChange={e => handleInputChange('direccion1', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.texto2}
                  fullWidth
                  placeholder='Ej: Edif. 5, Piso 2'
                  value={data?.direccion2}
                  onChange={e => handleInputChange('direccion2', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={8} md={6} lg={12}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.texto3}
                  fullWidth
                  placeholder='Ej: 809-000-0000'
                  value={data?.direccion3}
                  onChange={e => handleInputChange('direccion3', e.target.value)}
                />
              </Grid>
              <Grid item xs={4}>
                <CustomTextField
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.pais}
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
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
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
                  label={TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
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
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  {TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.DialogSucursal.boton2}
                </Button>
                <Button
                  onClick={() => {
                    handlesModifeSucursales(data)
                    Refrescardata()
                  }}
                  variant='tonal'
                >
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

export default ModificarSucursales
