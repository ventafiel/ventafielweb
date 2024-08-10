'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import type { Breakpoint } from '@mui/material'
import { Grid, MenuItem } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'
import { UpdateOffert } from '@/libs/OffersApi/ofertaRequest'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import {
  getAllCities,
  getAllCountries,
  getAllStates,
  newTarjetaFidelizacion
} from '@/libs/FidelizacionApi/FidelizacionRequestApi'

type CountryType = {
  countryId: number
  country: string
}

type StateType = {
  regionId: number
  region: string
}

type CityType = {
  cityId: number
  city: string
}

type ClienteDataType = {
  nombre: string
  correoElectronico: string
  contrasena: string
  celular: string
  cedula: string
  telefonoResidencia: string
  telefonoOficina: string
  pais: string
  sexo: string
  estadoCivil: string
  estadoProvincia: string
  ciudadMunicipio: string
  codigoPostal: string
  direccion1: string
  direccion2: string
  referencia: string
  numero: string
  identificacion: string
  tarjetaReferido: string
  tipoCliente: string
  subtipoCliente: string
  enviarSMS: string
  latitud: string
  longitud: string
  fechaRenovacion: string
}

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
}

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, type }: PropCreate) => {
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  const initialClienteData: ClienteDataType = {
    nombre: '',
    correoElectronico: '',
    celular: '',
    cedula: '',
    contrasena: '',
    telefonoResidencia: '',
    telefonoOficina: '',
    pais: '',
    sexo: '',
    estadoCivil: '',
    estadoProvincia: '',
    ciudadMunicipio: '',
    codigoPostal: '',
    direccion1: '',
    direccion2: '',
    referencia: '',
    numero: '',
    identificacion: '',
    tarjetaReferido: '',
    tipoCliente: '',
    subtipoCliente: '',
    enviarSMS: '',
    latitud: '',
    longitud: '',
    fechaRenovacion: ''
  }

  const [contryItems, setContryItems] = useState<CountryType[]>([])
  const [statesItems, setStatesItems] = useState<StateType[]>([])
  const [citiesItems, setCitiesItems] = useState<CityType[]>([])
  const [clienteData, setClienteData] = useState<ClienteDataType>(initialClienteData)

  const dataContries = UseFidelizacionRequestApi(getAllCountries)

  useEffect(() => {
    if (dataContries) {
      setContryItems(dataContries.data)
    }
  }, [dataContries])

  useEffect(() => {
    if (clienteData.pais !== '') {
      getAllStates(clienteData.pais).then(resp => {
        setStatesItems(resp)
      })

      getAllCities(clienteData.pais).then(resp => {
        setCitiesItems(resp)
      })
    }
  }, [clienteData.pais])

  const handleClientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target

    setClienteData(prevState => ({
      ...prevState,
      [name]: value
    }))
  }

  const [fullWidth] = useState<boolean>(true)
  const [maxWidth] = useState<Breakpoint>('md')

  const Title = type === 1 ? 'Crear Cliente' : 'Editar Cliente'

  const handleCloseUpdate = async () => {
    const request = { ...clienteData, empresaid: empresaId }

    await newTarjetaFidelizacion(request)

    onCloseUpdate()
  }

  const handlePostCloseUpdate = () => {
    const request = {}

    UpdateOffert(request)

    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
  }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            {Title}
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
          <CardContent>
            <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
              <Grid item xs={12} sm={8} md={6} lg={6}>
                <Typography>Nombre</Typography>
                <CustomTextField name='nombre' value={clienteData.nombre} fullWidth onChange={handleClientChange} />
              </Grid>

              <Grid item xs={12} sm={8} md={4} lg={6}>
                <Typography>Correo Electronico</Typography>
                <CustomTextField
                  name='correoElectronico'
                  value={clienteData.correoElectronico}
                  fullWidth
                  onChange={handleClientChange}
                />
              </Grid>

              {type === Number(1) ? (
                <>
                  <Grid item xs={12} sm={8} md={4} lg={6}>
                    <Typography>Contraseña</Typography>
                    <CustomTextField
                      name='contrasena'
                      value={clienteData.contrasena}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={8} md={4} lg={6}>
                    <Typography>Cedula / ID / NIC</Typography>
                    <CustomTextField name='cedula' value={clienteData.cedula} fullWidth onChange={handleClientChange} />
                  </Grid>
                </>
              ) : null}

              {type === Number(0) ? (
                <>
                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Celular</Typography>
                    <CustomTextField
                      name='celular'
                      value={clienteData.celular}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Telefono de residencia</Typography>
                    <CustomTextField
                      name='telefonoResidencia'
                      value={clienteData.telefonoResidencia}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Telefono de oficina</Typography>
                    <CustomTextField
                      name='telefonoOficina'
                      value={clienteData.telefonoOficina}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Pais</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-pais'
                      name='pais'
                      value={clienteData.pais}
                      placeholder='Selecciona un pais'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      {contryItems.map(item => (
                        <MenuItem key={item.countryId} value={item.countryId}>
                          {item.country}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Sexo</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-sexo'
                      name='sexo'
                      value={clienteData.sexo}
                      placeholder='Selecionar Sexo'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem value='H'>Nombre</MenuItem>
                      <MenuItem value='M'>Mujer</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Estado Civil</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-estado-civil'
                      name='estadoCivil'
                      value={clienteData.estadoCivil}
                      placeholder='Seleccionar Estado Civil'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem value='S'>Soltero(a)</MenuItem>
                      <MenuItem value='C'>Casado(a)</MenuItem>
                      <MenuItem value='D'>Divorciado(a)</MenuItem>
                      <MenuItem value='V'>Viudo(a)</MenuItem>
                      <MenuItem value='U'>Unión libre</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Estado / Provincia</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-estado-provincia'
                      name='estadoProvincia'
                      value={clienteData.estadoProvincia}
                      placeholder='Seleccionar Estado / Provincia'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      {statesItems.map(item => (
                        <MenuItem key={item.regionId} value={item.regionId}>
                          {item.region}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Ciudad / Municipio</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-ciudad-municipio'
                      name='ciudadMunicipio'
                      value={clienteData.ciudadMunicipio}
                      placeholder='Seleccionar Ciudad / Municipio'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      {citiesItems.map(item => (
                        <MenuItem key={item.cityId} value={item.cityId}>
                          {item.city}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Codigo Postal</Typography>
                    <CustomTextField
                      name='codigoPostal'
                      value={clienteData.codigoPostal}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Direccion 1</Typography>
                    <CustomTextField
                      name='direccion1'
                      value={clienteData.direccion1}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Direccion 2</Typography>
                    <CustomTextField
                      name='direccion2'
                      value={clienteData.direccion2}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Referencia</Typography>
                    <CustomTextField
                      name='referencia'
                      value={clienteData.referencia}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Numero</Typography>
                    <CustomTextField name='numero' value={clienteData.numero} fullWidth onChange={handleClientChange} />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Identificacion</Typography>
                    <CustomTextField
                      name='identificacion'
                      value={clienteData.identificacion}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Tarjeta referido</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-plan'
                      name='tarjetaReferido'
                      value={clienteData.tarjetaReferido}
                      placeholder='Selecciona una categoria'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem>Valor 1</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Tipo de cliente</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-plan'
                      name='tipoCliente'
                      value={clienteData.tipoCliente}
                      placeholder='Selecciona una categoria'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem>Valor 1</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Subtipo de cliente</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-plan'
                      name='subtipoCliente'
                      value={clienteData.subtipoCliente}
                      placeholder='Selecciona una categoria'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem>Valor 1</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Enviar SMS</Typography>
                    <CustomTextField
                      select
                      fullWidth
                      id='select-plan'
                      name='enviarSMS'
                      value={clienteData.enviarSMS}
                      placeholder='Selecciona una categoria'
                      onChange={handleClientChange}
                      SelectProps={{ displayEmpty: true }}
                    >
                      <MenuItem value='1'>Si</MenuItem>
                      <MenuItem value='0'>No</MenuItem>
                    </CustomTextField>
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Latitud</Typography>
                    <CustomTextField
                      name='latitud'
                      value={clienteData.latitud}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Logitud</Typography>
                    <CustomTextField
                      name='longitud'
                      value={clienteData.longitud}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={4}>
                    <Typography>Fecha de renovacion</Typography>
                    <CustomTextField
                      name='fechaRenovacion'
                      value={clienteData.fechaRenovacion}
                      fullWidth
                      onChange={handleClientChange}
                    />
                  </Grid>
                </>
              ) : null}

              <Grid
                item
                container
                display='flex'
                justifyContent='center'
                alignItems='center'
                width={'650px'}
                marginTop={'20px'}
                gap={4}
              >
                <Button onClick={handleClose} variant='tonal' color='secondary'>
                  Cancelar
                </Button>
                <Button variant='contained' onClick={handleCloseUpdate} className='is-full sm:is-auto'>
                  Guardar
                </Button>
                {type === Number(2) ? (
                  <Button
                    variant='contained'
                    startIcon={<i className='tabler-map-pin' />}
                    onClick={() => handlePostCloseUpdate}
                    className='is-full sm:is-auto'
                  >
                    Ver Mapa
                  </Button>
                ) : null}
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearOportunidad
