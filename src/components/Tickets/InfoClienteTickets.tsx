'use client'
import { useEffect, useState } from 'react'
import { GetEmpresaInfo } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CardContent, Card, Grid, CardHeader, MenuItem, Button, Box, Tab, Tabs } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'

import { TraduccionPages } from '@/utils/TraduccionPages'

// import type { Breakpoint, Direction } from '@mui/material'
import { getAllCountries } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import Alert from '@mui/material/Alert'
import { useParams } from 'next/navigation'
import EstadoCuentaCliente from './InfoClientes/EstadoCuentaCliente'
import AuditoriaClientesTicket from './InfoClientes/AuditoriaClientesTicket'
import TarjetaHabienteReport from './TarjetaHabienteReport'

// import ConsumosClientes from './ConsumosClientes'
import RecargasClientes from './RecargasClientes'
import TicketsClientes from './TicketsClientes'

type CustomizerProps = {
  visible: boolean
  handlerback: any
  dataDialog: any
}

interface Country {
  countryId: number
  country: string
  countryCode: string
}
interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

const InfoClienteTickets = ({ visible, handlerback, dataDialog }: CustomizerProps) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params = useParams()
  const countryOptions = UseFidelizacionHook(getAllCountries).data as Country[]

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  // const [logo, SetLogo] = useState(null)
  const [, setImage] = useState(false)

  useEffect(() => {
    if (valor.imageURL != '') {
      setImage(true)
      console.log('hola')
    }
  }, [valor.imageURL])

  const [data] = useState({
    nombre: '',
    empresaid: 0,
    rnc: '',
    direccion1: '',
    telofono: '',
    status: '',
    pais: '',
    ciudad: '',
    estado: '',
    direccion3: '',
    colorWeb: '',
    ImagUrl: '',
    email: '',
    clienteid: 0
  })

  type AddGeneralsData = {
    nombre?: string
    empresaid?: number
    rnc?: string
    direccion1?: string
    telefono?: string
    status?: string
    pais?: string
    ciudad?: string
    estado?: string
    direccion3?: string
    email?: string
    colorWeb?: string
    ImagUrl?: string
    clienteid?: number
  }

  type AddGeneralsDatainfoEmpresa = {
    data?: AddGeneralsData
  }
  const [ciudadOptions] = useState<any[]>([])

  const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
    nombre: data.nombre,
    empresaid: data.empresaid,
    rnc: data.rnc,
    direccion1: data.direccion1,
    telefono: data.telofono,
    status: data.status,
    pais: data.pais,
    clienteid: data.clienteid,
    ciudad: data.ciudad,
    estado: data.estado,
    direccion3: data.direccion3,
    email: data.email,
    ImagUrl: valor.imageURL,
    colorWeb: valor.colorWeb
  }

  const DataRequest = UseFidelizacionHook(GetEmpresaInfo, valor.empresaId)

  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialgenearlData)
  const [estadoOptions] = useState<any[]>([])

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setinfoEmpresa(prevState => ({ ...prevState, ...DataRequest.data }))

      // handleChange('primaryColor', '#000000')
    }
  }, [DataRequest.data])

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
        {value === index && <Box sx={{ paddingTop: '24px' }}>{children}</Box>}
      </div>
    )
  }

  // useEffect(() => {
  //   if (DataRequest.data && typeof DataRequest.data === 'object') {
  //     SetDataContacto(prevState => ({ ...prevState, ...DataRequest.data }))
  //   }
  // }, [DataRequest.data])

  const handleInputChange = (field: keyof AddGeneralsData, value: any) => {
    setinfoEmpresa(prevState => ({
      ...prevState,
      [field]: value
    }))
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  useEffect(() => {
    handleInputChange('ImagUrl', valor.imageURL)
  }, [])

  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`
    }
  }

  const [value, setValueTap] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValueTap(newValue)
  }

  useEffect(() => {
    const data = {
      nombre: dataDialog.nombreCliente,
      empresaid: valor.empresaId,
      clienteid: valor.clienteid,
      rnc: dataDialog.clienteRnc,
      direccion1: '',
      telofono: '',
      status: '',
      pais: '',
      ciudad: '',
      estado: '',
      direccion3: '',
      colorWeb: '',
      ImagUrl: '',
      email: ''
    }

    setinfoEmpresa(data)
  }, [dataDialog])

  return visible ? (
    <>
      <div style={{ display: 'flex' }}>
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

        <Grid>
          <Card>
            <CardHeader title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.InformacionGeneral} />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
              <Grid container spacing={{ xs: 2, md: 5 }}>
                <Grid item xs={6} sm={6} md={4} lg={6}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.NombreEmpresa}
                    name='companyname'
                    variant='outlined'
                    placeholder='Busness Name'
                    value={infoEmpresa.nombre}
                    onChange={e => handleInputChange('nombre', e.target.value)}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={4} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label='RNC / ID / NICK / CEDULA'
                    name='ID'
                    variant='outlined'
                    placeholder='PIN Code'
                    value={infoEmpresa.rnc}
                    onChange={e => handleInputChange('rnc', e.target.value)}
                  ></CustomTextField>
                </Grid>
                <Grid item xs={4} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Telefono}
                    name='phone'
                    variant='outlined'
                    placeholder='PIN CODE'
                    value={infoEmpresa.direccion3}
                    onChange={e => handleInputChange('direccion3', e.target.value)}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={6}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    value={infoEmpresa.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={6}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                    name='email'
                    variant='outlined'
                    placeholder='Telefono'
                    value={infoEmpresa.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={12}></Grid>
                <Grid item xs={4} sm={6} md={4} lg={4}>
                  <CustomTextField
                    fullWidth
                    select
                    label='Pais/Región'
                    name='Country'
                    variant='outlined'
                    value={infoEmpresa.pais}
                    placeholder='Countrys'
                    onChange={e => handleInputChange('pais', String(e.target.value))}
                  >
                    {countryOptions.map(option => (
                      <MenuItem key={option.countryId} value={option.countryId}>
                        {option.country}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={4} sm={6} md={4} lg={4}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                    name='City'
                    variant='outlined'
                    placeholder='City'
                    value={infoEmpresa.ciudad}
                    onChange={e => handleInputChange('ciudad', String(e.target.value))}
                  >
                    {ciudadOptions.map(option => (
                      <MenuItem key={option.cityId} value={option.cityId}>
                        {option.city}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={4} sm={6} md={4} lg={4}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
                    name='state'
                    variant='outlined'
                    placeholder='State'
                    value={infoEmpresa.estado}
                    onChange={e => handleInputChange('estado', String(e.target.value))}
                  >
                    <MenuItem value=''>
                      {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                    </MenuItem>

                    {estadoOptions.map(option => (
                      <MenuItem key={option.regionId} value={option.regionId}>
                        {option.region}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={6}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    value={infoEmpresa.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={6}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                    name='email'
                    variant='outlined'
                    placeholder='Telefono'
                    value={infoEmpresa.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                  ></CustomTextField>
                </Grid>
                <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end', gap: 3, marginTop: 10 }}>
                  <Button
                    size='large'
                    variant='contained'
                    onClick={() => {
                      handlerback()
                    }}
                  >
                    Guardar
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
          <br />
          <br />
          <Grid>
            <Grid item xs={12} sx={{ display: 'flex', gap: 3, marginTop: 10 }}>
              <div>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '1400px' }}>
                  <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
                    <Tab label='Tarjeta Habiente' {...a11yProps(0)} />
                    <Tab label='Tarjeta' {...a11yProps(1)} />
                    <Tab label='Recargas' {...a11yProps(2)} />
                    <Tab label='Consumos' {...a11yProps(3)} />
                    <Tab label='Tickets' {...a11yProps(4)} />
                    <Tab label='Estado de Cuenta' {...a11yProps(5)} />
                    <Tab label='Auditoria' {...a11yProps(6)} />
                  </Tabs>
                </Box>
                <CustomTabPanel value={value} index={0}>
                  <h1>Tarjeta Habiente</h1>
                  <TarjetaHabienteReport dataDialog={dataDialog.clienteid} />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={1}>
                  <h1>Tarjetas</h1>

                  <></>
                </CustomTabPanel>
                <CustomTabPanel value={value} index={2}>
                  <h1>Recargas</h1>
                </CustomTabPanel>
                <CustomTabPanel value={value} index={3}>
                  <h1>RecargasClientes</h1>

                  <RecargasClientes />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={4}>
                  <h1>TicketsClientes</h1>

                  <TicketsClientes />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={5}>
                  <h1>Estado de Cuenta</h1>

                  {/* <ConsumosClientes /> */}
                  <EstadoCuentaCliente />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={6}>
                  <AuditoriaClientesTicket dataDialog={dataDialog.clienteid} />
                </CustomTabPanel>
              </div>
            </Grid>
          </Grid>
          <br />

          <br />
        </Grid>
      </div>
    </>
  ) : null
}

export default InfoClienteTickets
