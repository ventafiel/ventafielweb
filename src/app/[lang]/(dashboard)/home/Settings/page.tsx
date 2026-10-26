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
  MenuItem,
  Divider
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

type SettingsSectionHeaderProps = {
  icon: string
  title: string
  description: string
}

const SettingsSectionHeader = ({ icon, title, description }: SettingsSectionHeaderProps) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3, mb: 5 }}>
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'primary.main',
        bgcolor: 'primary.lighter'
      }}
    >
      <i className={`${icon} text-xl`} />
    </Box>
    <Box>
      <Typography variant='h6' sx={{ fontWeight: 700, lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary'>
        {description}
      </Typography>
    </Box>
  </Box>
)

const SettingsInfo = ({ children }: { children: React.ReactNode }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 2,
      borderRadius: 1,
      px: 3,
      py: 2.5,
      bgcolor: 'primary.lighter',
      color: 'primary.main'
    }}
  >
    <i className='tabler-info-circle text-lg' />
    <Typography variant='body2' sx={{ fontWeight: 600, color: 'primary.main' }}>
      {children}
    </Typography>
  </Box>
)

const compactFieldSx = {
  '& .MuiInputBase-root': {
    height: 40,
    bgcolor: 'background.paper'
  },
  '& input': {
    py: 1.75
  }
}

type AddGeneralsData = {
  Fid_al_acumular_puntos: number
  Fid_bonificar_con_puntos: number
  nombre?: string
  monto_calcular_puntos?: number
  puntos_genera_valor?: number
  puntos_genera_cantidad?: number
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

const normalizeEmpresaConfig = (config: Partial<AddGeneralsData>, fallback: AddGeneralsData): AddGeneralsData => {
  // Guia de mapeo:
  // Izquierda: "Por cada RD$ X gastados" -> puntos_genera_cantidad.
  // Derecha: "otorgar Y puntos" -> puntos_genera_valor.
  const puntosGeneraCantidad = config.puntos_genera_cantidad ?? config.monto_calcular_puntos ?? 0
  const puntosGeneraValor = config.puntos_genera_valor ?? config.cantidad_punto_regalar ?? 0

  const periodoVencimiento = config.Fid_periodo_vencimiento ?? (config.fecha_limpiar_puntos ? 'T' : '0')

  return {
    ...fallback,
    ...config,
    monto_calcular_puntos: puntosGeneraValor,
    cantidad_punto_regalar: puntosGeneraCantidad,
    puntos_genera_cantidad: puntosGeneraCantidad,
    puntos_genera_valor: puntosGeneraValor,
    Fid_periodo_vencimiento: periodoVencimiento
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
    puntos_genera_valor: 0,
    puntos_genera_cantidad: 0,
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

  const initialgenearlData: AddGeneralsData = {
    nombre: data.nombre,
    monto_calcular_puntos: data.monto_calcular_puntos,
    puntos_genera_valor: data.puntos_genera_valor,
    puntos_genera_cantidad: data.puntos_genera_cantidad,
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
      const storedConfig = JSON.parse(stored)

      return normalizeEmpresaConfig(storedConfig, initialgenearlData)
    }

    return initialgenearlData
  })

  useEffect(() => {
    if (datacompany.data && typeof datacompany.data === 'object') {
      const companyConfig = datacompany.data as Partial<AddGeneralsData>

      setValue(prevState => normalizeEmpresaConfig(companyConfig, prevState))
    }
  }, [datacompany.data])

  // Mantiene los cambios temporales aunque el usuario cambie de pestana antes de guardar.
  useEffect(() => {
    localStorage.setItem('TempEmpresaConfig', JSON.stringify(value))
  }, [value])

  // const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  // const handleSelectChange = (e: any) => {
  //   const newValue = e.target.value === 'Si' ? true : false

  //   setValue({ ...value, imprime_boletos: newValue })
  // }
  const formatDate = (date: string) => {
    if (!date || date === '') {
      return new Date().toISOString().split('T')[0]
    }

    const dateTime = new Date(date)

    if (Number.isNaN(dateTime.getTime())) {
      return new Date().toISOString().split('T')[0]
    }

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

  const puntosSinVencimiento = String(value?.Fid_periodo_vencimiento ?? '') === '0'

  const reponseMessage = () => {
    Swal.fire({
      icon: 'success',
      title: 'Puntos',
      text: 'Puntos modificado con exito',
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

  const renderPointsPanel = () => (
    <Grid container spacing={5} alignItems='stretch'>
      <Grid item xs={12} md={6}>
        <Card sx={{ height: '100%', borderRadius: 1.5, boxShadow: '0 4px 18px rgba(47, 43, 61, 0.12)' }}>
          <CardContent sx={{ p: { xs: 5, sm: 6 }, height: '100%' }}>
            <SettingsSectionHeader
              icon='tabler-coins'
              title='Acumulación de puntos'
              description='Define cómo tus clientes ganan puntos por sus compras.'
            />

            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 4 }}>
              <Typography variant='body2' color='text.secondary'>
                Por cada
              </Typography>
              <TextField
                size='small'
                type='number'
                placeholder='1,000'
                value={
                  value?.puntos_genera_cantidad ? Number(Math.max(0, value.puntos_genera_cantidad).toFixed(2)) : ''
                }
                name='puntos_genera_cantidad'
                onChange={e =>
                  setValue({
                    ...value,
                    puntos_genera_cantidad: Number(e.target.value)
                  })
                }
                InputProps={{
                  startAdornment: <InputAdornment position='start'>RD$</InputAdornment>
                }}
                sx={{ ...compactFieldSx, width: 150 }}
              />
              <Typography variant='body2' color='text.secondary'>
                gastados
              </Typography>
              <i className='tabler-arrow-right text-xl text-textSecondary' />
              <Typography variant='body2' color='text.secondary'>
                otorgar
              </Typography>
              <TextField
                size='small'
                type='number'
                placeholder='10'
                value={value?.puntos_genera_valor || ''}
                onChange={e =>
                  setValue({
                    ...value,
                    puntos_genera_valor: Number(e.target.value),
                    monto_calcular_puntos: Number(e.target.value)
                  })
                }
                sx={{ ...compactFieldSx, width: 120 }}
              />
              <Typography variant='body2' color='text.secondary'>
                puntos.
              </Typography>
            </Box>

            <SettingsInfo>
              Ejemplo: si un cliente consume RD${Number(value?.puntos_genera_cantidad || 1000).toLocaleString()}, recibirá{' '}
              {value?.puntos_genera_valor || 0} puntos.
            </SettingsInfo>

            <Divider sx={{ my: 6 }} />

            <SettingsSectionHeader
              icon='tabler-gift'
              title='Bonificación por acumulación'
              description='Incentiva la fidelidad de tus clientes con puntos adicionales.'
            />

            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 3 }}>
              <Typography variant='body2' color='text.secondary'>
                Al alcanzar
              </Typography>
              <TextField
                size='small'
                type='number'
                placeholder='1,000'
                value={value?.Fid_al_acumular_puntos || ''}
                onChange={e =>
                  setValue({ ...value, Fid_al_acumular_puntos: Number(e.target.value.replace(/[^0-9]/g, '')) })
                }
                sx={{ ...compactFieldSx, width: 120 }}
              />
              <Typography variant='body2' color='text.secondary'>
                puntos
              </Typography>
              <i className='tabler-arrow-right text-xl text-textSecondary' />
              <Typography variant='body2' color='text.secondary'>
                bonificar
              </Typography>
              <TextField
                size='small'
                type='number'
                placeholder='100'
                value={value?.Fid_bonificar_con_puntos || ''}
                onChange={e =>
                  setValue({
                    ...value,
                    Fid_bonificar_con_puntos: Number(e.target.value.replace(/[^0-9]/g, ''))
                  })
                }
                sx={{ ...compactFieldSx, width: 120 }}
              />
              <Typography variant='body2' color='text.secondary'>
                puntos adicionales.
              </Typography>
            </Box>

            <Typography variant='caption' color='text.secondary' sx={{ display: 'block', fontStyle: 'italic' }}>
              El cliente recibirá puntos extra automáticamente cuando alcance la cantidad configurada.
            </Typography>

            <Divider sx={{ my: 6 }} />

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Switch
                checked={Boolean(value?.imprimir_Total_puntos)}
                onChange={e => setValue({ ...value, imprimir_Total_puntos: e.target.checked })}
              />
              <Box>
                <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                  Mostrar puntos en el recibo
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  Muestra en el comprobante de compra los puntos generados y el saldo actual del cliente.
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card sx={{ height: '100%', borderRadius: 1.5, boxShadow: '0 4px 18px rgba(47, 43, 61, 0.12)' }}>
          <CardContent sx={{ p: { xs: 5, sm: 6 }, height: '100%' }}>
            <SettingsSectionHeader
              icon='tabler-refresh'
              title='Canje y vencimiento'
              description='Configura cómo se canjean y cuándo vencen los puntos.'
            />

            <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 2 }}>
              Valor de canje
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                border: theme => `1px solid ${theme.palette.divider}`,
                borderRadius: 1,
                p: 3,
                mb: 6,
                bgcolor: 'action.hover'
              }}
            >
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                1 punto =
              </Typography>
              <TextField
                size='small'
                type='number'
                name='puntos_valor'
                placeholder='5.00'
                value={value?.puntos_valor ? Number(value.puntos_valor.toFixed(2)) : ''}
                onChange={e => setValue({ ...value, puntos_valor: Number(e.target.value) })}
                InputProps={{
                  startAdornment: <InputAdornment position='start'>RD$</InputAdornment>
                }}
                sx={{ ...compactFieldSx, width: 140 }}
              />
            </Box>

            <Divider sx={{ mb: 6 }} />

            <SettingsSectionHeader
              icon='tabler-calendar-event'
              title='Vencimiento de puntos'
              description='Los puntos expirarán automáticamente según la frecuencia configurada.'
            />

            <Grid container spacing={4} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 2 }}>
                  Frecuencia
                </Typography>
                <CustomTextField
                  select
                  fullWidth
                  size='small'
                  value={String(value?.Fid_periodo_vencimiento ?? 'T')}
                  onChange={e =>
                    setValue(prev => ({
                      ...prev,
                      Fid_periodo_vencimiento: e.target.value,
                      fecha_limpiar_puntos: e.target.value === '0' ? '' : prev.fecha_limpiar_puntos,
                      dias_vencer_puntos: e.target.value === '0' ? 0 : prev.dias_vencer_puntos
                    }))
                  }
                  sx={compactFieldSx}
                >
                  <MenuItem value='T'>Seleccionar</MenuItem>
                  <MenuItem value='0'>Sin fecha de vencimiento</MenuItem>
                  <MenuItem value='1'>Semanal</MenuItem>
                  <MenuItem value='2'>Mensual</MenuItem>
                  <MenuItem value='3'>Trimestral</MenuItem>
                  <MenuItem value='4'>Cuatrimestral</MenuItem>
                  <MenuItem value='5'>Semestral</MenuItem>
                  <MenuItem value='6'>Anual</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 2 }}>
                  Próximo vencimiento
                </Typography>
                <TextField
                  fullWidth
                  size='small'
                  type='date'
                  disabled={puntosSinVencimiento}
                  value={
                    puntosSinVencimiento ? '' : formatDate(value?.fecha_limpiar_puntos ?? new Date().toISOString().split('T')[0])
                  }
                  onChange={e => setValue({ ...value, fecha_limpiar_puntos: formatDateToYYYYMMDD(e.target.value) })}
                  sx={compactFieldSx}
                />
              </Grid>
            </Grid>

            <SettingsInfo>
              {puntosSinVencimiento
                ? 'Los puntos de los clientes no tendrán fecha de vencimiento.'
                : 'Los puntos de los clientes se vencerán automáticamente en la frecuencia y fecha establecidas.'}
            </SettingsInfo>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )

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
          {renderPointsPanel()}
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
            <ButtonUpdateEmpresa responseMessage={reponseMessage} data={value} />
          </div>
        </div>
      </div>
    </>
  )
}

export default Page
