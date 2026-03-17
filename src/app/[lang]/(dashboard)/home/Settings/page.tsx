'use client'
import React, { useEffect, useState } from 'react'

import type { SnackbarCloseReason } from '@mui/material'
import {
  CardContent,
  Card,
  Grid,
  Tabs,
  Tab,
  Box,
  FormControlLabel,
  Switch,
  Alert,
  Snackbar,
  Typography,
  InputAdornment,
  MenuItem
} from '@mui/material'

// import{  Button} from '@mui/material'

// import classNames from 'classnames'
// import useMediaQuery from '@mui/material/useMediaQuery'

// // Use `import type` for imports that are only used as types
// import type { Theme } from '@mui/material/styles'

// import TextField from '@/@core/components/mui/TextField'

import TextField from '@mui/material/TextField'

// Local imports
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { GetConfiguracionEmpresa } from '@/libs/FidelizacionApi/FidelizacionConfiguracionRequestApi'
import ButtonUpdateEmpresa from '@/components/utils/buttonUpdateEmpresa'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

//TOUR
import { useTour } from '@reactour/tour'
import CustomTextField from '@/@core/components/mui/TextField'
import Swal from 'sweetalert2'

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

const Page = () => {
  // TOUR

  const { setIsOpen, setCurrentStep } = useTour()

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(8)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const datacompany = UseFidelizacionRequestApi(GetConfiguracionEmpresa, valor.empresaId)

  const [data, setData] = useState({
    nombre: '',
    monto_calcular_puntos: 0,
    cantidad_punto_regalar: 0,
    puntos_referimiento: 0,
    puntos_valor: 0,
    boletos_monto: 0,
    imprimir_Total_puntos: false,
    boletos_cantidad: 0,
    fecha_limpiar_puntos: '',
    redimir_boletos: false,
    dias_vencer_puntos: 0,
    generar_boletos_puntos: 0,
    imprime_boletos: false,
    Fid_periodo_vencimiento: 'T',
    Fid_bonificar_con_puntos: 0,
    Fid_al_acumular_puntos: 0
  })

  const [valueTap, setValueTap] = useState(0)

  const [alert, /*setAlert*/] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [open, setOpen] = useState(false)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValueTap(newValue)
  }

  useEffect(() => {
    if (datacompany.data && typeof datacompany.data === 'object') {
      setData(prevState => ({ ...prevState, ...datacompany.data }))
    }
  }, [datacompany.data])

  type AddGeneralsData = {
    Fid_al_acumular_puntos: number
    Fid_bonificar_con_puntos: number
    nombre?: string
    monto_calcular_puntos?: number
    cantidad_punto_regalar?: number
    puntos_referimiento?: number
    puntos_valor?: number
    boletos_monto?: number
    imprimir_Total_puntos?: boolean
    boletos_cantidad?: number
    fecha_limpiar_puntos?: string
    redimir_boletos?: boolean
    dias_vencer_puntos?: number
    generar_boletos_puntos?: number
    imprime_boletos?: boolean
    empresaid: number
    Fid_periodo_vencimiento: string
  }

  type AddGeneralsDataProps = {
    data?: AddGeneralsData
  }

  const initialgenearlData: AddGeneralsDataProps['data'] = {
    nombre: data.nombre,
    monto_calcular_puntos: data.monto_calcular_puntos,
    cantidad_punto_regalar: data.cantidad_punto_regalar,
    puntos_referimiento: data.puntos_referimiento,
    puntos_valor: data.puntos_valor,
    boletos_monto: data.boletos_monto,
    imprimir_Total_puntos: data.imprimir_Total_puntos,
    boletos_cantidad: data.boletos_cantidad,
    fecha_limpiar_puntos: data.fecha_limpiar_puntos,
    redimir_boletos: data.redimir_boletos,
    dias_vencer_puntos: data.dias_vencer_puntos,
    generar_boletos_puntos: data.generar_boletos_puntos,
    imprime_boletos: data.imprime_boletos,
    empresaid: valor.empresaId,
    Fid_periodo_vencimiento: 'T',
    Fid_bonificar_con_puntos: data.Fid_bonificar_con_puntos,
    Fid_al_acumular_puntos: data.Fid_al_acumular_puntos
  }

  const [value, setValue] = useState<AddGeneralsData>(() => {
    // Al iniciar, intenta cargar desde localStorage
    const stored = localStorage.getItem('TempEmpresaConfig')

    if (stored) {
      return JSON.parse(stored)
    }

    return initialgenearlData
  })

  useEffect(() => {
    if (datacompany.data && typeof datacompany.data === 'object') {
      setValue(prevState => ({ ...prevState, ...datacompany.data }))
      
      // Guardar en localStorage al cargar datos del endpoint
      localStorage.setItem('TempEmpresaConfig', JSON.stringify({ ...value, ...datacompany.data }))
    }
  }, [datacompany.data])

  // Guardar en localStorage cada vez que se edita
  useEffect(() => {
    localStorage.setItem('TempEmpresaConfig', JSON.stringify(value))
  }, [value])

  // const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  // const handleSelectChange = (e: any) => {
  //   const newValue = e.target.value === 'Si' ? true : false

  //   setValue({ ...value, imprime_boletos: newValue })
  // }
  const formatDate = (date: string) => {
    if (!date || date === '' || new Date(date).getFullYear()) {
      return new Date().toISOString().split('T')[0] 
    }

    const dateTime = new Date(date)
    const year = dateTime.getFullYear()
    const month = String(dateTime.getMonth() + 1).padStart(2, '0')
    const day = String(dateTime.getDate()).padStart(2, '0')
    const formattedDate = `${year}-${month}-${day}`

    return formattedDate
  }

  const formatDateToYYYYMMDD = (dateString: any) => {
    if (!dateString) return new Date().toISOString().split('T')[0] // Default to today's date if no date is provided

    const dateTime = new Date(dateString)

    const year = dateTime.getFullYear()
    const month = String(dateTime.getMonth() + 1).padStart(2, '0')
    const day = String(dateTime.getDate()).padStart(2, '0')
    const formattedDate = `${month}/${Number(day) + 1}/${year}`

    return formattedDate
  }


  const reponseMessage = () => {
    Swal.fire({
      icon: 'success',
      title: 'Puntos',
      text: 'Puntos modificado con éxito',
      confirmButtonText: 'Aceptar'
    }).then(() => {
      location.reload()
    })
  }

  const handleClose = (event?: React.SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return
    }

    setOpen(false)
  }

  return (
    <>
      <div className='step-9'>
        <Snackbar
          open={open}
          autoHideDuration={4000}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert onClose={handleClose} severity={alert?.severity} variant='filled' sx={{ width: '100%' }}>
            {alert?.message}
          </Alert>
        </Snackbar>

        <Tabs value={valueTap} onChange={handleChange} aria-label='basic tabs example'>
          <Tab label='Puntos' {...a11yProps(0)} />
          <Tab label='Rifas / Sorteo' {...a11yProps(1)} />
        </Tabs>
        <CustomTabPanel value={valueTap} index={0}>
          <Grid container spacing={5}>
            <Grid item xs={15} sm={6} md={6} lg={6}>
              <Card>
                <CardContent className='sm:!p-12' style={{ height: '398.5px' }}>
                  <Grid>
                    <h2>
                      {/* {
                      TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                        .ConfiguracionFidelizacion
                    } */}
                      Emisión de Puntos
                    </h2>
                  </Grid>
                  <br />
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .Montoparacalcularpuntos
                      }
                    </Typography>
                    <TextField
                      className='is-[150px]'
                      type='Number'
                      value={Number((Math.max(0,value?.monto_calcular_puntos || 0).toFixed(2)))}
                      name='monto_calcular_puntos'
                      onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                      InputProps={{
                        startAdornment: <InputAdornment position='start'>$</InputAdornment>
                      }}
                    ></TextField>                    
                  </div>

                  {/*               <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .Cantidaddepuntosregalar
                      }
                    </Typography>
                    <TextField
                      className='is-[150px]'
                      type='Number'
                      value={value.cantidad_punto_regalar}
                      onChange={e => setValue({ ...value, cantidad_punto_regalar: Number(e.target.value) })}
                    ></TextField>
                  </div>*/}

                  {/*                 <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .PuntosporReferimiento
                      }
                    </Typography>
                    <TextField
                      className='is-[150px]'
                      type='Number'
                      value={value?.puntos_referimiento || 0}
                      onChange={e => setValue({ ...value, puntos_referimiento: Number(e.target.value) })}
                    ></TextField>
                  </div>*/}
                  <FormControlLabel
                  sx={{ mb: 2.5 }} 
                  
                    control={
                      <Switch
                        defaultChecked
                        checked={value?.imprimir_Total_puntos}
                        onChange={e => setValue({ ...value, imprimir_Total_puntos: e.target.checked })}
                      />
                    }
                    
                   style={{ marginBottom: '20px' }}
                    label={
                      TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                        .ImprimirTotaldePuntos
                    }
                  />
                  
               <h2 style={{ marginBottom: '26px'}}>
                Reglas de Bonificación
              </h2>
              
              <div style={{ marginBottom: '16px' }}></div>
              <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '200px' }}>

                  <Typography className='font-medium' color='text.primary' style={{ marginBottom: '4px' }}>
                    Al Acumular (Puntos)
                  </Typography>
                  <TextField
                    className='is-[200px]'
                    type='text'
                    inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', style: { height: '25px', fontSize: '15px', padding: '6px 10px' } }}
                    value={value?.Fid_al_acumular_puntos || ''}
                    onChange={e => setValue({ ...value, Fid_al_acumular_puntos: Number(e.target.value.replace(/[^0-9]/g, '')) })}
                    style={{ minHeight: '32px', fontSize: '15px', padding: '0' }}
                  />
                </div>
             
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: '200px' }}>
                  <Typography className='font-medium' color='text.primary' style={{ marginBottom: '4px' }}>
                    Bonificar con (Puntos)
                  </Typography>
                  <TextField
                    className='is-[200px]'
                    type='text'
                    inputProps={{ inputMode: 'numeric', pattern: '[0-9]*', style: { height: '25px', fontSize: '15px', padding: '6px 10px' } }}
                    value={value?.Fid_bonificar_con_puntos || ''}
                    onChange={e => setValue({ ...value, Fid_bonificar_con_puntos: Number(e.target.value.replace(/[^0-9]/g, '')) })}
                    style={{ minHeight: '32px', fontSize: '15px', padding: '0' }}
                  />  
                </div>
              </div>

                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={15} sm={6} md={6} lg={6}>
              <Card>
                <CardContent className='sm:!p-12' style={{ height: '398.5px' }}>
                  <Grid>
                    <h2>
                      {/* {
                      TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                        .ConfiguracionFidelizacion
                    } */}
                      Canje de Puntos
                    </h2>
                  </Grid>
                  <br />
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .ValordeCadaPunto
                      }
                    </Typography>
                    <TextField
                      className='is-[150px]'
                      type='Number'
                      name='puntos_valor'
                      value={Number((value?.puntos_valor || 0).toFixed(2))}
                      onChange={e => setValue({ ...value, puntos_valor: Number(e.target.value) })}
                      InputProps={{
                        startAdornment: <InputAdornment position='start'>$</InputAdornment>
                      }}
                    ></TextField>
                  </div>

                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .FechaParaLimpiarPuntos
                      }
                    </Typography>
                    <CustomTextField
                      select
                      className='is-[150px]'

                      // value={value?.fid_periodo_vencimiento || 'T'}
                      value={value?.Fid_periodo_vencimiento || 'T'}
                      onChange={(e) => setValue((prev) => ({ ...prev, Fid_periodo_vencimiento: e.target.value }))}
                    >
                      <MenuItem value='T'>Seleccionar</MenuItem>
                      <MenuItem value='1'>Semanal</MenuItem>
                      <MenuItem value='2'>Mensual</MenuItem>
                      <MenuItem value='3'>Trimestral</MenuItem>
                      <MenuItem value='4'>Cuatrimestral</MenuItem>
                      <MenuItem value='5'>Semestral</MenuItem>
                      <MenuItem value='6'>Anual</MenuItem>
                    </CustomTextField>
                  
                    <TextField
                      className='is-[150px]'
                      type='date'
                      value={formatDate(value?.fecha_limpiar_puntos ?? new Date().toISOString().split('T')[0])}
                      onChange={e => setValue({ ...value, fecha_limpiar_puntos: formatDateToYYYYMMDD(e.target.value) })}
                    ></TextField>
                  </div>
                  {/*              <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.DiasParaVencer}
                    </Typography>
                    <TextField
                      className='is-[150px]'
                      type='Number'
                      value={value?.dias_vencer_puntos || 0}
                      onChange={e => setValue({ ...value, dias_vencer_puntos: Number(e.target.value) })}
                    ></TextField>
                  </div>*/}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </CustomTabPanel>
        <CustomTabPanel value={valueTap} index={1}>
          <Grid container spacing={5}>
            <Grid item xs={15} sm={6} md={6} lg={6}>
              <Card>
                <CardContent className='sm:!p-12'>
                  <Grid>
                    <h2>
                      {/* {
                      TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                        .ConfiguracionFidelizacion
                    } */}
                      Emisión de Boletos
                    </h2>
                  </Grid>
                  <br />
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .MontoparaEmitirBoletos
                      }
                    </Typography>
                    <TextField
                      type='Number'
                      className='is-[150px]'
                      value={Math.round(((value?.boletos_monto || 0) * 100) / 100).toFixed(2)}
                      onChange={e => setValue({ ...value, boletos_monto: Number(e.target.value) })}
                      InputProps={{
                        startAdornment: <InputAdornment position='start'>$</InputAdornment>
                      }}
                    ></TextField>
                  </div>
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .CantidadDeBoletosEmitir
                      }
                    </Typography>
                    <TextField
                      type='Number'
                      className='is-[150px]'
                      value={value.boletos_cantidad}
                      onChange={e => setValue({ ...value, boletos_cantidad: Number(e.target.value) })}
                    ></TextField>
                  </div>

                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .PuntosParaGenerarBoletos
                      }
                    </Typography>
                    <TextField
                      type='Number'
                      className='is-[150px]'
                      value={value?.generar_boletos_puntos || 0}
                      onChange={e => setValue({ ...value, generar_boletos_puntos: Number(e.target.value) })}
                    ></TextField>
                  </div>

                  <FormControlLabel
                    control={
                      <Switch
                        defaultChecked
                        checked={value.imprime_boletos}
                        onChange={e => setValue({ ...value, imprime_boletos: e.target.checked })}
                      />
                    }
                    label={
                      TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ImprimirBoletos
                    }
                  />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={15} sm={6} md={6} lg={6}>
              <Card>
                <CardContent className='sm:!p-12'>
                  <Grid>
                    <h2>
                      {/* {
                      TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                        .ConfiguracionFidelizacion
                    } */}
                      Canje de Boletos
                    </h2>
                  </Grid>
                  <br />
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .ValordeCadaPunto
                      }
                    </Typography>
                    <TextField
                      type='Number'
                      className='is-[150px]'
                      value={Math.round(((value?.puntos_valor || 0) * 100) / 100).toFixed(2)}
                      onChange={e => setValue({ ...value, puntos_valor: Number(e.target.value) })}
                      InputProps={{
                        startAdornment: <InputAdornment position='start'>$</InputAdornment>
                      }}
                    ></TextField>
                  </div>
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {
                        TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                          .FechaParaLimpiarPuntos
                      }
                    </Typography>
                    <TextField
                      type='date'
                      className='is-[150px]'
                      value={formatDate(value?.fecha_limpiar_puntos ?? new Date().toISOString().split('T')[0])}
                      onChange={e => setValue({ ...value, fecha_limpiar_puntos: formatDateToYYYYMMDD(e.target.value) })}
                    ></TextField>
                  </div>
                  <div className='flex flex-wrap items-center justify-between gap-x-2 mbe-2.5'>
                    <Typography className='font-medium' color='text.primary'>
                      {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.DiasParaVencer}
                    </Typography>
                    <TextField
                      type='Number'
                      className='is-[150px]'
                      value={value?.dias_vencer_puntos || 0}
                      onChange={e => setValue({ ...value, dias_vencer_puntos: Number(e.target.value) })}
                    ></TextField>
                  </div>

                  <FormControlLabel
                    control={
                      <Switch
                        defaultChecked
                        checked={value?.redimir_boletos}
                        onChange={e => setValue({ ...value, redimir_boletos: e.target.checked })}
                      />
                    }
                    label={
                      TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.RedimirBoletos
                    }
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </CustomTabPanel>
        <div className='flex flex-row gap-2 justify-between'>
          <br />
          <div className='step-10'>
            {/* Al guardar, usar los datos temporales de localStorage */}
            <ButtonUpdateEmpresa responseMessage={reponseMessage} data={JSON.parse(localStorage.getItem('TempEmpresaConfig') || '{}')}/>
          </div>
        </div>
      </div>
    </>
  )
}

export default Page
