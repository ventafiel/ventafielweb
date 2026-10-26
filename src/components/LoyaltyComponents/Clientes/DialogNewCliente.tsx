'use client'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import type { Breakpoint } from '@mui/material'
import { Alert, Box, Grid, MenuItem, Tab, Tabs } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'

import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'

// import MenuItem from '@mi/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'

// import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'

// import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'
import { UpdateOffert } from '@/libs/OffersApi/ofertaRequest'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import {
  editTarjetaFidelizacion,
  getAllCities,
  getAllCountries,
  getAllStates,
  getReferidos,
  getSubTipoCliente,
  getTipoCliente,
  newTarjetaFidelizacion
} from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

// TOUR
import { useTour } from '@reactour/tour'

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

type ClienteType = {
  tipoId: number
  nombre: string
}

type SubClienteType = {
  subtipoId: number
  nombre: string
}

type ReferidosType = {
  tarjetaId: number
  nombre: string
}

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  type: number
  data?: CustomerType
}

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  )
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  }
}

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, type, data }: PropCreate) => {
  const { setCurrentStep } = useTour()

  if (open) {
    setCurrentStep(5)
  }

  //setIsOpen(true)
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)
  const { usuarioid } = JSON.parse(localStorage.getItem('Values')!)

  const initialClienteData: CustomerType = {
    tarjetaid: data?.tarjetaid || '',
    contrasena: '',
    cedula: data?.cedula || '',
    nombre: data?.nombre || '',
    direccion1: data?.direccion1 || '',
    direccion2: data?.direccion2 || '',
    telefono: data?.telefono || '',
    celular: data?.celular || '',
    oficina: data?.oficina || '',
    correo: data?.correo || '',
    tipoid: data?.tipoid || 0,
    referencia: data?.referencia || '',
    conyugue_telefono: data?.conyugue_telefono || '',
    sexo: data?.sexo || '',
    estado_civil: data?.estado_civil || '',
    fecha_nac: data?.fecha_nac || null,
    conyugue_nombre: data?.conyugue_nombre || '',
    fecha_boda: data?.fecha_boda || null,
    tarjeta_referido: data?.tarjeta_referido || '',
    countryID: data?.countryID || 0,
    regionID: data?.regionID || 0,
    cityId: data?.cityId || 0,
    latitud: data?.latitud || '',
    longitud: data?.longitud || '',
    zipcode: data?.zipcode || '',
    envia_sms: data?.envia_sms || 0,
    pasatiempo: data?.pasatiempo || '',
    subtipoid: data?.subtipoid || 0,
    vehiculo_marca: data?.vehiculo_marca || '',
    vehiculo_modelo: data?.vehiculo_modelo || '',
    vehiculo_ano: data?.vehiculo_ano || 0,
    vehiculo_color: data?.vehiculo_color || '',
    vehiculo_placa: data?.vehiculo_placa || '',
    vehiculo_chasis: data?.vehiculo_chasis || '',
    vehiculo_km: data?.vehiculo_km || 0,
    vehiculo_gomas: data?.vehiculo_gomas || '',
    vehiculo_seguro: data?.vehiculo_seguro || '',
    vehiculo_poliza: data?.vehiculo_poliza || '',
    vehiculo_vence: data?.vehiculo_vence || null,
    equipo_serie: data?.equipo_serie || '',
    equipo_label: data?.equipo_label || '',
    equipo_marca: data?.equipo_marca || '',
    equipo_modelo: data?.equipo_modelo || '',
    equipo_disco: data?.equipo_disco || '',
    equipo_bateria: data?.equipo_bateria || '',
    equipo_memoria: data?.equipo_memoria || '',
    vencimiento: data?.vencimiento || null
  }

  const [contryItems, setContryItems] = useState<CountryType[]>([])
  const [statesItems, setStatesItems] = useState<StateType[]>([])
  const [citiesItems, setCitiesItems] = useState<CityType[]>([])
  const [clienteTypeItems, setClienteTypeItems] = useState<ClienteType[]>([])
  const [subClienteTypeItems, setSubClienteTypeItems] = useState<SubClienteType[]>([])
  const [referidosItems, setReferidosItems] = useState<ReferidosType[]>([])
  const [clienteData, setClienteData] = useState<CustomerType>(initialClienteData)
  const [valueTap, setValueTap] = useState(0)

  useEffect(() => {
    if (data || type === 1) {
      setClienteData({
        tarjetaid: data?.tarjetaid || '',
        contrasena: '',
        cedula: data?.cedula || '',
        nombre: data?.nombre || '',
        direccion1: data?.direccion1 || '',
        direccion2: data?.direccion2 || '',
        telefono: data?.telefono || '',
        celular: data?.celular || '',
        oficina: data?.oficina || '',
        correo: data?.correo || '',
        tipoid: data?.tipoid || 0,
        referencia: data?.referencia || '',
        conyugue_telefono: data?.conyugue_telefono || '',
        sexo: data?.sexo || '',
        estado_civil: data?.estado_civil || '',
        fecha_nac: data?.fecha_nac || null,
        conyugue_nombre: data?.conyugue_nombre || '',
        fecha_boda: data?.fecha_boda || null,
        tarjeta_referido: data?.tarjeta_referido || '',
        countryID: data?.countryID || 0,
        regionID: data?.regionID || 0,
        cityId: data?.cityId || 0,
        latitud: data?.latitud || '',
        longitud: data?.longitud || '',
        zipcode: data?.zipcode || '',
        envia_sms: data?.envia_sms || 0,
        pasatiempo: data?.pasatiempo || '',
        subtipoid: data?.subtipoid || 0,
        vehiculo_marca: data?.vehiculo_marca || '',
        vehiculo_modelo: data?.vehiculo_modelo || '',
        vehiculo_ano: data?.vehiculo_ano || 0,
        vehiculo_color: data?.vehiculo_color || '',
        vehiculo_placa: data?.vehiculo_placa || '',
        vehiculo_chasis: data?.vehiculo_chasis || '',
        vehiculo_km: data?.vehiculo_km || 0,
        vehiculo_gomas: data?.vehiculo_gomas || '',
        vehiculo_seguro: data?.vehiculo_seguro || '',
        vehiculo_poliza: data?.vehiculo_poliza || '',
        vehiculo_vence: data?.vehiculo_vence || null,
        equipo_serie: data?.equipo_serie || '',
        equipo_label: data?.equipo_label || '',
        equipo_marca: data?.equipo_marca || '',
        equipo_modelo: data?.equipo_modelo || '',
        equipo_disco: data?.equipo_disco || '',
        equipo_bateria: data?.equipo_bateria || '',
        equipo_memoria: data?.equipo_memoria || '',
        vencimiento: data?.vencimiento || null
      })
    }
  }, [data])
  const dataContries = UseFidelizacionRequestApi(getAllCountries)
  const tipoCliente = UseFidelizacionRequestApi(getTipoCliente, { empresaId })
  const referidos = UseFidelizacionRequestApi(getReferidos, { empresaId })

  useEffect(() => {
    if (referidos) {
      setReferidosItems(referidos.data)
    }
  }, [referidos])

  useEffect(() => {
    if (tipoCliente) {
      setClienteTypeItems(tipoCliente.data)
    }
  }, [tipoCliente])

  useEffect(() => {
    if (clienteData.tipoid !== 0) {
      getSubTipoCliente({ tipoId: clienteData.tipoid, empresaId }).then(resp => {
        setSubClienteTypeItems(resp)
      })
    }
  }, [clienteData.tipoid, empresaId])

  useEffect(() => {
    if (dataContries) {
      setContryItems(dataContries.data)
    }
  }, [dataContries])

  useEffect(() => {
    if (clienteData.countryID !== 0) {
      getAllStates(clienteData.countryID).then(resp => {
        setStatesItems(resp)
      })
    } else {
      setStatesItems([])
    }
  }, [clienteData.countryID])

  useEffect(() => {
    if (clienteData.regionID !== 0) {
      getAllCities(clienteData.regionID).then(resp => {
        setCitiesItems(resp)
      })
    } else {
      setCitiesItems([])
    }
  }, [clienteData.regionID])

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

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const handleCloseUpdate = async () => {
    const request = { ...clienteData, empresaid: empresaId, usuarioid }

    if (type === 1) {
      await newTarjetaFidelizacion(request).then((res) => {
        if (String(res.message).includes('exitosamente')) {
          setAlert({
            message: res.message,
            severity: 'success'
          })
        } else {
          setAlert({
            message: res.message,
            severity: 'error'
          })
        }
      })
    } else {
      await editTarjetaFidelizacion(request)
    }

    onCloseUpdate()
    setCurrentStep(6)
  }

  const handlePostCloseUpdate = () => {
    const request = {}

    UpdateOffert(request)

    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
    setCurrentStep(6)
  }

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValueTap(newValue)
  }

  setTimeout(() => {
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
        maxWidth={maxWidth}
        fullWidth={fullWidth}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          {type === 0 ? (
            <>
              <Tabs value={valueTap} onChange={handleChange} aria-label='basic tabs example'>
                <Tab label='Datos Generales' {...a11yProps(0)} />
                {/* <Tab label='Otros Datos' {...a11yProps(1)} />
                <Tab label='Vehiculo' {...a11yProps(2)} />
                <Tab label='Equipo' {...a11yProps(3)} /> */}
              </Tabs>
            </>
          ) : null}

          <Typography variant='h3' component='span' marginTop={5}>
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
            {type === Number(0) ? (
              <>
                <CustomTabPanel value={valueTap} index={0}>
                  <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                      <Typography>Nombre</Typography>
                      <CustomTextField
                        name='nombre'
                        value={clienteData.nombre}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={6}>
                      <Typography>Correo Electronico</Typography>
                      <CustomTextField
                        name='correo'
                        value={clienteData.correo}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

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
                        name='telefono'
                        value={clienteData.telefono}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Telefono de oficina</Typography>
                      <CustomTextField
                        name='oficina'
                        value={clienteData.oficina}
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
                        name='CountryID'
                        value={clienteData.countryID}
                        placeholder='Selecciona un pais'
                        onChange={(e) => {
                          setClienteData((prev) => ({
                            ...prev,
                            countryID: Number(e.target.value),
                            regionID: 0,
                            cityId: 0
                          }))
                        }}
                        SelectProps={{ displayEmpty: true }}
                      >
                        <MenuItem key={0} value={0} selected>
                          Seleccione un país
                        </MenuItem>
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
                        name='estado_civil'
                        value={clienteData.estado_civil}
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
                        name='RegionID'
                        value={clienteData.regionID}
                        placeholder='Seleccionar Estado / Provincia'
                        onChange={(e) => {
                          setClienteData((prev) => ({
                            ...prev,
                            regionID: Number(e.target.value),
                            cityId: 0
                          }))
                        }}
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
                        name='CityId'
                        value={clienteData.cityId}
                        placeholder='Seleccionar Ciudad / Municipio'
                        onChange={(e) => {
                          setClienteData((prev) => ({
                            ...prev,
                            cityId: Number(e.target.value)
                          }))
                        }}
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
                        name='zipcode'
                        value={clienteData.zipcode}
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
                      <CustomTextField
                        name='tarjetaid'
                        disabled={true}
                        value={clienteData.tarjetaid}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Identificación</Typography>
                      <CustomTextField
                        name='cedula'
                        value={clienteData.cedula}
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
                        name='tarjeta_referido'
                        value={clienteData.tarjeta_referido}
                        placeholder='Selecciona una categoria'
                        onChange={handleClientChange}
                        SelectProps={{ displayEmpty: true }}
                      >
                        {referidosItems.map(item => (
                          <MenuItem key={item.tarjetaId} value={item.tarjetaId}>
                            {item.nombre}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Tipo de cliente</Typography>
                      <CustomTextField
                        select
                        fullWidth
                        id='select-plan'
                        name='tipoid'
                        value={clienteData.tipoid}
                        placeholder='Selecciona una categoria'
                        onChange={handleClientChange}
                        SelectProps={{ displayEmpty: true }}
                      >
                        {clienteTypeItems.map(item => (
                          <MenuItem key={item.tipoId} value={item.tipoId}>
                            {item.nombre}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Subtipo de cliente</Typography>
                      <CustomTextField
                        select
                        fullWidth
                        id='select-plan'
                        name='subtipoid'
                        value={clienteData.subtipoid}
                        placeholder='Selecciona una categoria'
                        onChange={handleClientChange}
                        SelectProps={{ displayEmpty: true }}
                      >
                        {subClienteTypeItems.map(item => (
                          <MenuItem key={item.subtipoId} value={item.subtipoId}>
                            {item.nombre}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Enviar SMS</Typography>
                      <CustomTextField
                        select
                        fullWidth
                        id='select-plan'
                        name='envia_sms'
                        value={clienteData.envia_sms}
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
                      <AppReactDatepicker
                        selected={clienteData.vencimiento}
                        showYearDropdown
                        showMonthDropdown
                        onChange={(date: Date) => setClienteData({ ...clienteData, vencimiento: date })}
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        customInput={<CustomTextField value={clienteData.vencimiento} fullWidth />}
                      />
                    </Grid>
                  </Grid>
                </CustomTabPanel>
                <CustomTabPanel value={valueTap} index={1}>
                  <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
                    <Grid item xs={12} sm={8} md={4} lg={6}>
                      <Typography>Fecha nacimiento</Typography>
                      {/* <CustomTextField
                        name='fecha_nac'
                        type='date'
                        value={clienteData.fecha_nac}
                        fullWidth
                        onChange={handleClientChange}
                      /> */}
                      <AppReactDatepicker
                        selected={clienteData.fecha_nac}
                        showYearDropdown
                        showMonthDropdown
                        onChange={(date: Date) => setClienteData({ ...clienteData, fecha_nac: date })}
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        customInput={<CustomTextField value={clienteData.fecha_nac} fullWidth />}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={6}>
                      <Typography>Nombre del conyugue</Typography>
                      <CustomTextField
                        name='conyugue_nombre'
                        value={clienteData.conyugue_nombre}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography> Teléfono del conyugue</Typography>
                      <CustomTextField
                        name='conyugue_telefono'
                        value={clienteData.conyugue_telefono}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Fecha aniversario</Typography>
                      {/* <CustomTextField
                        name='fecha_boda'
                        type='date'
                        value={clienteData.fecha_boda}
                        fullWidth
                        onChange={handleClientChange}
                      /> */}
                      <AppReactDatepicker
                        selected={clienteData.fecha_boda}
                        showYearDropdown
                        showMonthDropdown
                        onChange={(date: Date) => setClienteData({ ...clienteData, fecha_boda: date })}
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        customInput={<CustomTextField value={clienteData.fecha_boda} fullWidth />}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Pasatiempo</Typography>
                      <CustomTextField
                        name='pasatiempo'
                        value={clienteData.pasatiempo}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                  </Grid>
                </CustomTabPanel>
                <CustomTabPanel value={valueTap} index={2}>
                  <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Marca</Typography>
                      <CustomTextField
                        name='vehiculo_marca'
                        value={clienteData.vehiculo_marca}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Modelo</Typography>
                      <CustomTextField
                        name='vehiculo_modelo'
                        value={clienteData.vehiculo_modelo}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Año</Typography>
                      <CustomTextField
                        name='vehiculo_ano'
                        value={clienteData.vehiculo_ano}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Color</Typography>
                      <CustomTextField
                        name='vehiculo_color'
                        value={clienteData.vehiculo_color}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Placa</Typography>
                      <CustomTextField
                        name='vehiculo_placa'
                        value={clienteData.vehiculo_placa}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Chasis</Typography>
                      <CustomTextField
                        name='vehiculo_chasis'
                        value={clienteData.vehiculo_chasis}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Kilometraje</Typography>
                      <CustomTextField
                        name='vehiculo_km'
                        value={clienteData.vehiculo_km}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Numero de Gomas</Typography>
                      <CustomTextField
                        name='vehiculo_gomas'
                        value={clienteData.vehiculo_gomas}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Compania de seguro</Typography>
                      <CustomTextField
                        name='vehiculo_seguro'
                        value={clienteData.vehiculo_seguro}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Poliza de seguro</Typography>
                      <CustomTextField
                        name='vehiculo_poliza'
                        value={clienteData.vehiculo_poliza}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Vencimiento seguro</Typography>
                      {/* <CustomTextField
                        name='vehiculo_vence'
                        type='date'
                        value={clienteData.vehiculo_vence}
                        fullWidth
                        onChange={handleClientChange}
                      /> */}
                      <AppReactDatepicker
                        selected={clienteData.vehiculo_vence}
                        showYearDropdown
                        showMonthDropdown
                        onChange={(date: Date) => setClienteData({ ...clienteData, vehiculo_vence: date })}
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        customInput={<CustomTextField value={clienteData.vehiculo_vence} fullWidth />}
                      />
                    </Grid>
                  </Grid>
                </CustomTabPanel>
                <CustomTabPanel value={valueTap} index={3}>
                  <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center'>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Serie</Typography>
                      <CustomTextField
                        name='equipo_serie'
                        value={clienteData.equipo_serie}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Label</Typography>
                      <CustomTextField
                        name='equipo_label'
                        value={clienteData.equipo_label}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Marca</Typography>
                      <CustomTextField
                        name='equipo_marca'
                        value={clienteData.equipo_marca}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Modelo</Typography>
                      <CustomTextField
                        name='equipo_modelo'
                        value={clienteData.equipo_modelo}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Serie Disco</Typography>
                      <CustomTextField
                        name='equipo_disco'
                        value={clienteData.equipo_disco}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Serie Batería</Typography>
                      <CustomTextField
                        name='equipo_bateria'
                        value={clienteData.equipo_bateria}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8} md={4} lg={4}>
                      <Typography>Serie Memoria</Typography>
                      <CustomTextField
                        name='equipo_memoria'
                        value={clienteData.equipo_memoria}
                        fullWidth
                        onChange={handleClientChange}
                      />
                    </Grid>
                  </Grid>
                </CustomTabPanel>
              </>
            ) : null}

            <Grid container spacing={3} display='flex' justifyContent='center' alignItems='center' className='step-6'>
              {type === Number(1) ? (
                <>
                  <Grid item xs={12} sm={8} md={6} lg={6}>
                    <Typography>Nombre</Typography>
                    <CustomTextField name='nombre' value={clienteData.nombre} fullWidth onChange={handleClientChange} />
                  </Grid>

                  <Grid item xs={12} sm={8} md={4} lg={6}>
                    <Typography>Correo Electronico</Typography>
                    <CustomTextField name='correo' value={clienteData.correo} fullWidth onChange={handleClientChange} />
                  </Grid>
                  <Grid item xs={12} sm={8} md={4} lg={6}>
                    <Typography>Contraseña</Typography>
                    <CustomTextField
                      name='contrasena'
                      value={clienteData.contrasena}
                      type='password'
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
