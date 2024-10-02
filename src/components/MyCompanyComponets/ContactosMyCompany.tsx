'use client'
import { useEffect, useState } from 'react'
import { GetEmpresaInfo } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CardContent, Card, Grid, CardHeader, Button, MenuItem } from '@mui/material'
import classNames from 'classnames'

// import { toast } from 'react-toastify'
import CustomTextField from '@/@core/components/mui/TextField'
import { usePathname } from 'next/navigation'
import { VerficacionFuntions } from '@/components/utils/VerficacionFuntions'

import { TraduccionPages } from '@/utils/TraduccionPages'

import type { Breakpoint, Direction } from '@mui/material'
import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { UpdateEmpresasContacsInfo } from '@/libs/MiEmpresaApi/UserList'
import Alert from '@mui/material/Alert'

type CustomizerProps = {
  breakpoint?: Breakpoint | 'xxl' | `${number}px` | `${number}rem` | `${number}em`
  dir?: Direction
  disableDirection?: boolean
  params: any
}

interface Country {
  countryId: number
  country: string
  countryCode: string
}

const ContactosMyCompany = ({ params }: CustomizerProps) => {
  const countryOptions = UseFidelizacionHook(getAllCountries).data as Country[]

  const pathname = usePathname()
  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos

  const [data] = useState({
    infoEmpresa: [
      {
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
        email: ''
      }
    ],
    contactoprincipal: [
      {
        id: 0,
        empresaid: 0,
        nombre: '',
        correo: '',
        direccion: '',
        ciudad: '',
        estado: '',
        pais: '',
        telefono: '',
        cargo: '',
        area: ''
      }
    ],
    countryes: [
      {
        countryId: 0,
        country: '',
        countryCode: ''
      }
    ]
  })

  type AddGeneralsData = {
    infoEmpresa: [
      {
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
      }
    ]

    countryes: [
      {
        countryId?: number
        country?: string
        countryCode?: string
      }
    ]

    contactoprincipal: [
      {
        id?: number
        empresaid?: number
        nombre?: string
        correo?: string
        direccion?: string
        ciudad?: string
        estado?: string
        pais?: string
        telefono?: string
        cargo?: string
        area?: string
      }
    ]

    contactopagos: [
      {
        id?: number
        empresaid?: number
        nombre?: string
        correo?: string
        direccion?: string
        ciudad?: string
        estado?: string
        pais?: string
        telefono?: string
        cargo?: string
        area?: string
      }
    ]

    contactoSistema: [
      {
        id?: number
        empresaid?: number
        nombre?: string
        correo?: string
        direccion?: string
        ciudad?: string
        estado?: string
        pais?: string
        telefono?: string
        cargo?: string
        area?: string
      }
    ]
  }

  type AddGeneralsDatainfoEmpresa = {
    data?: AddGeneralsData
  }
  const [ciudadOptionsPrincipal, setCiudadOptionsPrincipal] = useState<any[]>([])
  const [ciudadOptionsPago, setCiudadOptionsPago] = useState<any[]>([])
  const [ciudadOptionsSistema, setCiudadOptionsSistema] = useState<any[]>([])

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
    infoEmpresa: [
      {
        nombre: data.infoEmpresa[0].nombre,
        empresaid: data.infoEmpresa[0].empresaid,
        rnc: data.infoEmpresa[0].rnc,
        direccion1: data.infoEmpresa[0].direccion1,
        telefono: data.infoEmpresa[0].telofono,
        status: data.infoEmpresa[0].status,
        pais: data.infoEmpresa[0].pais,
        ciudad: data.infoEmpresa[0].ciudad,
        estado: data.infoEmpresa[0].estado,
        direccion3: data.infoEmpresa[0].direccion3,
        email: data.infoEmpresa[0].email,
        colorWeb: valor.colorWeb
      }
    ],

    countryes: [
      {
        countryId: Number(data.countryes?.map(x => x.countryId)),
        country: String(data.countryes?.map(x => x.country)),
        countryCode: String(data.countryes?.map(x => x.countryCode))
      }
    ],
    contactoprincipal: [
      {
        id: data.contactoprincipal[0].id,
        empresaid: valor.empresaId,
        nombre: data.contactoprincipal[0].nombre,
        correo: data.contactoprincipal[0].correo,
        direccion: data.contactoprincipal[0].direccion,
        ciudad: data.contactoprincipal[0].ciudad,
        estado: data.contactoprincipal[0].estado,
        pais: data.contactoprincipal[0].pais,
        telefono: data.contactoprincipal[0].telefono,
        cargo: data.contactoprincipal[0].cargo,
        area: data.contactoprincipal[0].area
      }
    ],
    contactopagos: [
      {
        id: data.contactoprincipal[0].id,
        empresaid: data.contactoprincipal[0].empresaid,
        nombre: data.contactoprincipal[0].nombre,
        correo: data.contactoprincipal[0].correo,
        direccion: data.contactoprincipal[0].direccion,
        ciudad: data.contactoprincipal[0].ciudad,
        estado: data.contactoprincipal[0].estado,
        pais: data.contactoprincipal[0].pais,
        telefono: data.contactoprincipal[0].telefono,
        cargo: data.contactoprincipal[0].cargo,
        area: data.contactoprincipal[0].area
      }
    ],
    contactoSistema: [
      {
        id: data.contactoprincipal[0].id,
        empresaid: data.contactoprincipal[0].empresaid,
        nombre: data.contactoprincipal[0].nombre,
        correo: data.contactoprincipal[0].correo,
        direccion: data.contactoprincipal[0].direccion,
        ciudad: data.contactoprincipal[0].ciudad,
        estado: data.contactoprincipal[0].estado,
        pais: data.contactoprincipal[0].pais,
        telefono: data.contactoprincipal[0].telefono,
        cargo: data.contactoprincipal[0].cargo,
        area: data.contactoprincipal[0].area
      }
    ]
  }

  const DataRequest = UseFidelizacionHook(GetEmpresaInfo, valor.empresaId)

  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialgenearlData)
  const [pais] = useState<number>(68)
  const [prevPais, setPrevPais] = useState(pais)
  const [estadoOptionsPrincipal, setEstadoOptionsPrincipal] = useState<any[]>([])
  const [estadoOptionsPago, setEstadoOptionsPago] = useState<any[]>([])
  const [estadoOptionsSistema, setEstadoOptionsSistema] = useState<any[]>([])

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setinfoEmpresa(prevState => ({ ...prevState, ...DataRequest.data }))
    }
  }, [DataRequest.data])

  useEffect(() => {
    // if (Number(infoEmpresa.infoEmpresa[0].pais) !== prevPais) {
    getAllCities(infoEmpresa.contactoprincipal[0].pais)
      .then(result => {
        setCiudadOptionsPrincipal(result)
      })
      .catch(error => {
        console.error('Error fetching cities:', error)
      })

    getAllStates(infoEmpresa.contactoprincipal[0].pais)
      .then(result => {
        setEstadoOptionsPrincipal(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })

    setPrevPais(pais)
  }, [infoEmpresa.contactoprincipal[0].pais, prevPais])

  useEffect(() => {
    // if (Number(infoEmpresa.infoEmpresa[0].pais) !== prevPais) {
    getAllCities(infoEmpresa.contactopagos[0].pais)
      .then(result => {
        setCiudadOptionsPago(result)
      })
      .catch(error => {
        console.error('Error fetching cities:', error)
      })

    getAllStates(infoEmpresa.contactoprincipal[0].pais)
      .then(result => {
        setEstadoOptionsPago(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })

    setPrevPais(pais)
  }, [infoEmpresa.contactopagos[0].pais, prevPais])

  useEffect(() => {
    // if (Number(infoEmpresa.infoEmpresa[0].pais) !== prevPais) {
    getAllCities(infoEmpresa.contactoSistema[0].pais)
      .then(result => {
        setCiudadOptionsSistema(result)
      })
      .catch(error => {
        console.error('Error fetching cities:', error)
      })

    getAllStates(infoEmpresa.contactoprincipal[0].pais)
      .then(result => {
        setEstadoOptionsSistema(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })

    setPrevPais(pais)
  }, [infoEmpresa.contactoSistema[0].pais, prevPais])

  const handleInputChange = (field: keyof any, value: any) => {
    setinfoEmpresa(prevState => ({
      ...prevState,
      contactoprincipal: prevState.contactoprincipal?.map(item => ({
        ...item,
        [field]: value
      })) as [any]
    }))
  }

  const handleInputChangeContactoPago = (field: keyof any, value: any) => {
    setinfoEmpresa(prevState => ({
      ...prevState,
      contactopagos: prevState.contactopagos.map(item => ({
        ...item,
        [field]: value
      })) as [any]
    }))
  }

  const handleInputChangeContactoSistema = (field: keyof any, value: any) => {
    setinfoEmpresa(prevState => ({
      ...prevState,
      contactoSistema: prevState.contactoSistema.map(item => ({
        ...item,
        [field]: value
      })) as [any]
    }))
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
      <Grid container spacing={{ xs: 1, md: 6 }} className='step-6'>
        <Grid item xs={12}>
          <Card>
            <CardHeader
              title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CardTitulo1}
              className='pbe-0'
            />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.nombre}
                    name='contactname'
                    variant='outlined'
                    value={infoEmpresa.contactoprincipal[0].nombre}
                    placeholder='Nombre'
                    onChange={e => handleInputChange('nombre', String(e.target.value))}
                  ></CustomTextField>
                </Grid>
{/* 
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.ID}
                    name='ID'
                    variant='outlined'
                    placeholder='ID'
                    disabled
                    value={infoEmpresa.contactoprincipal[0].id}
                    onChange={e => handleInputChange('id', e.target.value)}
                  ></CustomTextField>
                </Grid> */}

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.telefono}
                    name='phone'
                    value={infoEmpresa.contactoprincipal[0].telefono}
                    variant='outlined'
                    placeholder='Telefono'
                    onChange={e => handleInputChange('telefono', String(e.target.value))}
                  ></CustomTextField>

                  {/* <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Direccion}
                    name='Address'
                    variant='outlined'
                    value={infoEmpresa.contactoprincipal[0].direccion}
                    onChange={e => handleInputChange('direccion', e.target.value)}
                    placeholder='Address'
                    className={classNames('min-is-[1000px]')}
                  ></CustomTextField> */}
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.correo}
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    value={infoEmpresa.contactoprincipal[0].correo}
                    onChange={e => handleInputChange('correo', String(e.target.value))}
                  ></CustomTextField>
                </Grid>

                {/* <Grid item xs={6} sm={6} md={4} lg={3}>

                </Grid> */}
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    select
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Pais}
                    name='Country'
                    variant='outlined'
                    value={infoEmpresa.contactoprincipal[0].pais}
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

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                    name='City'
                    variant='outlined'
                    placeholder='City'
                    value={infoEmpresa.contactoprincipal[0].ciudad}
                    onChange={e => handleInputChange('ciudad', String(e.target.value))}
                  >
                    {ciudadOptionsPrincipal.map(option => (
                      <MenuItem key={option.cityId} value={option.cityId}>
                        {option.city}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.estado}
                    name='state'
                    variant='outlined'
                    placeholder='State'
                    value={infoEmpresa.contactoprincipal[0].estado}
                    onChange={e => handleInputChange('estado', String(e.target.value))}
                  >
                    <MenuItem value=''>
                      {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                    </MenuItem>

                    {estadoOptionsPrincipal?.map(option => (
                      <MenuItem key={option.regionId} value={option.regionId}>
                        {option.region}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Direccion}
                    name='Address'
                    variant='outlined'
                    value={infoEmpresa.contactoprincipal[0].direccion}
                    onChange={e => handleInputChange('direccion', e.target.value)}
                    placeholder='Address'
                  ></CustomTextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader
              title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CardTitulo2}
              className='pbe-0'
            />

            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.nombre}
                    name='contactname'
                    variant='outlined'
                    placeholder='Nombre'
                    value={infoEmpresa.contactopagos[0].nombre}
                    onChange={e => handleInputChangeContactoPago('nombre', String(e.target.value))}
                  ></CustomTextField>
                </Grid>

                {/* <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.ID}
                    name='ID'
                    variant='outlined'
                    placeholder='ID'
                    disabled
                    value={infoEmpresa.contactopagos[0].id}
                    onChange={e => handleInputChangeContactoPago('id', String(e.target.value))}
                  ></CustomTextField>
                </Grid> */}

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.telefono}
                    name='phone'
                    variant='outlined'
                    placeholder='Telefono'
                    value={infoEmpresa.contactopagos[0].telefono}
                    onChange={e => handleInputChangeContactoPago('telefono', String(e.target.value))}
                  ></CustomTextField>
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.correo}
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    value={infoEmpresa.contactopagos[0].correo}
                    onChange={e => handleInputChangeContactoPago('correo', String(e.target.value))}
                  ></CustomTextField>
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    select
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Pais}
                    name='Country'
                    variant='outlined'
                    value={infoEmpresa.contactopagos[0].pais}
                    placeholder='Countrys'
                    onChange={e => handleInputChangeContactoPago('pais', String(e.target.value))}
                  >
                    {countryOptions.map(option => (
                      <MenuItem key={option.countryId} value={option.countryId}>
                        {option.country}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                    name='City'
                    variant='outlined'
                    placeholder='City'
                    value={infoEmpresa.contactopagos[0].ciudad}
                    onChange={e => handleInputChangeContactoPago('ciudad', String(e.target.value))}
                  >
                    {ciudadOptionsPago.map(option => (
                      <MenuItem key={option.cityId} value={option.cityId}>
                        {option.city}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.estado}
                    name='state'
                    variant='outlined'
                    placeholder='State'
                    value={infoEmpresa.contactopagos[0].estado}
                    onChange={e => handleInputChangeContactoPago('estado', String(e.target.value))}
                  >
                    <MenuItem value=''>
                      {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                    </MenuItem>

                    {estadoOptionsPago?.map(option => (
                      <MenuItem key={option.regionId} value={option.regionId}>
                        {option.region}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Direccion}
                    name='Address'
                    variant='outlined'
                    placeholder='Address'
                    value={infoEmpresa.contactopagos[0].direccion}
                    onChange={e => handleInputChangeContactoPago('direccion', String(e.target.value))}
                  ></CustomTextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader
              title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CardTitulo3}
              className='pbe-0'
            />
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
              <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.nombre}
                    name='contactname'
                    variant='outlined'
                    placeholder='Nombre'
                    value={infoEmpresa.contactoSistema[0].nombre}
                    onChange={e => handleInputChangeContactoSistema('nombre', String(e.target.value))}
                  ></CustomTextField>
                </Grid>

                {/* <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.ID}
                    name='ID'
                    variant='outlined'
                    placeholder='ID'
                    disabled
                    value={infoEmpresa.contactoSistema[0].id}
                    onChange={e => handleInputChangeContactoSistema('id', String(e.target.value))}
                  ></CustomTextField>
                </Grid> */}
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.telefono}
                    name='phone'
                    variant='outlined'
                    placeholder='Telefono'
                    value={infoEmpresa.contactoSistema[0].telefono}
                    onChange={e => handleInputChangeContactoSistema('telefono', String(e.target.value))}
                  ></CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.correo}
                    name='email'
                    variant='outlined'
                    placeholder='Email'
                    value={infoEmpresa.contactoSistema[0].correo}
                    onChange={e => handleInputChangeContactoSistema('correo', String(e.target.value))}
                  ></CustomTextField>
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    select
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Pais}
                    name='Country'
                    variant='outlined'
                    value={infoEmpresa.contactoSistema[0].pais}
                    placeholder='Countrys'
                    onChange={e => handleInputChangeContactoSistema('pais', String(e.target.value))}
                  >
                    {countryOptions.map(option => (
                      <MenuItem key={option.countryId} value={option.countryId}>
                        {option.country}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                    name='City'
                    variant='outlined'
                    placeholder='City'
                    value={infoEmpresa.contactoSistema[0].ciudad}
                    onChange={e => handleInputChangeContactoSistema('ciudad', String(e.target.value))}
                  >
                    {ciudadOptionsSistema.map(option => (
                      <MenuItem key={option.cityId} value={option.cityId}>
                        {option.city}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.estado}
                    name='state'
                    variant='outlined'
                    placeholder='State'
                    value={infoEmpresa.contactoSistema[0].estado}
                    onChange={e => handleInputChangeContactoSistema('estado', String(e.target.value))}
                  >
                    <MenuItem value=''>
                      {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Estado}
                    </MenuItem>

                    {estadoOptionsSistema?.map(option => (
                      <MenuItem key={option.regionId} value={option.regionId}>
                        {option.region}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={6} sm={6} md={4} lg={3}>
                  <CustomTextField
                    fullWidth
                    label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.formcontactos.Direccion}
                    name='Address'
                    variant='outlined'
                    placeholder='Address'
                    value={infoEmpresa.contactoSistema[0].direccion}
                    onChange={e => handleInputChangeContactoSistema('direccion', String(e.target.value))}
                  ></CustomTextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <br />
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'right', gap: 3 }}>
            <Button
              size='large'
              variant='contained'
              className={classNames('min-is-[200px]')}
              disabled={VerficacionFuntions(String(pathname.substring(3)), 'LkConfirmar', modulos)}
              onClick={() => {
                UpdateEmpresasContacsInfo(infoEmpresa, valor.empresaId)
                  .then(response => {
                    setAlert({ message: response, severity: 'success' })
                  })
                  .catch(error => {
                    setAlert({ message: error, severity: 'error' })
                  })
              }}
            >
              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.BotonAceptar}
            </Button>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}

export default ContactosMyCompany
