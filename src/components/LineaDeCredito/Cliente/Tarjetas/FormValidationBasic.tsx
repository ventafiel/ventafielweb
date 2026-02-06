'use client'

// React Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'

import FormControlLabel from '@mui/material/FormControlLabel'
import Button from '@mui/material/Button'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import { Alert, MenuItem, Switch } from '@mui/material'
import { useEffect, useState } from 'react'

import type { ModificarTarjeta } from '@/types/apps/LineaDeCredito/Cliente/Tarjeta'
import { ReporteModificarTarjeta, GetTarjetaDetalle } from '@/libs/CreditcLine/Cliente/Tarjeta';

import { misTarjetasNavigation } from './atom'
import { useAtom } from 'jotai'

import SupportTracker2 from '@/components/CRM/Dashboard/SupportTracker2'
import { formatNumber } from '@/utils/formatNumber'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'

import type { SystemMode } from '@/@core/types'
import { ReporteGrupo, ReporteSubGrupo } from '@/libs/CreditcLine/Cliente/Recarga'

type Grupo = {
  clienteid: number
  grupoid: number
  nombre: string
}
type SubGrupo = {
  subareaid: number
  nombre: string
}

const FormValidationBasic = ({ serverMode }: { serverMode: SystemMode }) => {

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [tarjetaNav] = useAtom(misTarjetasNavigation)

  const [tarjeta, setTarjeta] = useState<ModificarTarjeta>({
    tarjetaid: tarjetaNav.tarjetaid,
    clienteid: Values.clienteId,
    nombre: '',
    empresaid: tarjetaNav.empresaid || 0,
    grupoid: 0,
    subgrupoid: 0,
    celular: '',
    vehiculo: '',
    placa: '',
    kilometraje: '',
    tipoconsumo: '',
    asignacionFija: 0,
    montoTope: 0.0000,
    tipoMontoTope: '',
    capacidadTanque: 0,
    referencia1: '',
    referencia2: '',
    referencia3: '',
    productoConsumoId: 0,
    toleranciaMinuto: 0.00,
    metodoAutorizacion: 0,
    tracker: 0,
    pedirPlaca: false,
    lunes: false,
    martes: false,
    miercoles: false,
    jueves: false,
    viernes: false,
    sabado: false,
    domingo: false,
    usuarioid: Values.usuarioid,
    cantidad_galon: 0
  })

  const [grupos, setGrupos] = useState<Grupo[]>([])
  const [subGrupos, setSubGrupos] = useState<SubGrupo[]>([])


  const getInfo = async () => {

    try {
      const response = await GetTarjetaDetalle({
        tarjetaid: tarjetaNav.tarjetaid,
        empresaid: tarjetaNav.empresaid,
        clienteid: Values.clienteId,
        usuarioid: Values.usuarioid
      }) as ModificarTarjeta;

      setTarjeta({ ...response })

    } catch (error) {

      console.error(error)
    }
  }

  const sendData = async () => {
    try {
      await ReporteModificarTarjeta({
        ...tarjeta,
        empresaid: tarjetaNav.empresaid,
        clienteid: Values.clienteId,
        tarjetaid: tarjetaNav.tarjetaid,
        usuarioid: Values.usuarioid,
        asignacionFija: tarjeta.asignacionFija,
        montoTope: tarjeta.montoTope,
        toleranciaMinuto: tarjeta.toleranciaMinuto
      })
        .then((resp) => {
          if (String(resp).includes("correctamente")) {
            setAlert({ message: resp, severity: 'success' })
          } else {
            setAlert({ message: resp, severity: 'warning' })
          }
        })
    } catch (error) {

      console.error(error)
    }
  }

  const getGrupos = async () => {
    const response = await ReporteGrupo({ clienteid: Values.clienteId })

    setGrupos(response)
  }

  const getSubGrupos = async () => {
    const response = await ReporteSubGrupo({ clienteid: Values.clienteId, areaid: (tarjeta.grupoid) })

    setSubGrupos(response.subgrupo)
  }

  useEffect(() => {
    getInfo();
    getGrupos();
  }, [])

  useEffect(() => {
    getSubGrupos()
  }, [tarjeta.grupoid])

  setTimeout(() => {
    if (alert) {
      setAlert(null)
    }
  }, 5000)


  return (
    <>
      <div>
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
        <Card>
          <div className='flex justify-between'>
            <CardHeader title='Información General' />

          </div>
          <CardContent>
            <form onSubmit={() => { }}>
              <Grid container spacing={4}>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    disabled
                    label='Tarjetahabiente'
                    placeholder='Tarjeta Habiente'
                    value={tarjeta.nombre}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    disabled
                    fullWidth
                    label='Numero'
                    placeholder='NUMERO'
                    value={tarjeta.tarjetaid}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Grupo'
                    placeholder='PIN Code'
                    value={tarjeta.grupoid}
                    onChange={(e) => setTarjeta({ ...tarjeta, grupoid: Number(e.target.value) })}
                  >
                    {grupos?.map(grupo => (
                      <MenuItem key={grupo.grupoid} value={grupo.grupoid}>
                        {grupo.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Sub-Grupo'
                    placeholder='PIN Code'
                    value={tarjeta.subgrupoid}
                    onChange={(e) => setTarjeta({ ...tarjeta, subgrupoid: Number(e.target.value) })}
                  >
                    {subGrupos?.map(subGrupo => (
                      <MenuItem key={subGrupo.subareaid} value={subGrupo.subareaid}>
                        {subGrupo.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Telefono'
                    placeholder='Address'
                    value={tarjeta.celular}
                    onChange={(e) => setTarjeta({ ...tarjeta, celular: e.target.value })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Vehiculo'
                    placeholder='Address'
                    value={tarjeta.vehiculo}
                    onChange={(e) => setTarjeta({ ...tarjeta, vehiculo: e.target.value })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Placa'
                    placeholder='Address'
                    value={tarjeta.placa}
                    onChange={(e) => setTarjeta({ ...tarjeta, placa: e.target.value })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Kilometraje'
                    placeholder='Address'
                    value={tarjeta.kilometraje}
                    onChange={(e) => setTarjeta({ ...tarjeta, kilometraje: e.target.value })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Tipo de Consumo'
                    placeholder='United States'
                    value={tarjeta.tipoconsumo}
                    onChange={(e) => setTarjeta({ ...tarjeta, tipoconsumo: e.target.value })}
                  >
                    <MenuItem value="D">Diario</MenuItem>
                    <MenuItem value="S">Semanal</MenuItem>
                    <MenuItem value="Q">Quincenal</MenuItem>
                    <MenuItem value="M">Mensual</MenuItem>
                  </CustomTextField>
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Asignación Fija'
                    placeholder='Asginación Fija'
                    type="text"
                    value={formatNumberInput(tarjeta.asignacionFija, 4)}
                    onChange={(e) => setTarjeta({ ...tarjeta, asignacionFija: parseNumberInput(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Monto Tope'
                    type="text"
                    placeholder='State'
                    value={formatNumberInput(tarjeta.montoTope, 4)}
                    onChange={(e) => setTarjeta({ ...tarjeta, montoTope: parseNumberInput(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Tolerancia Minutos'
                    type="text"
                    placeholder='State'
                    value={formatNumberInput(tarjeta.toleranciaMinuto, 4)}
                    onChange={(e) => setTarjeta({ ...tarjeta, toleranciaMinuto: parseNumberInput(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='Capacidad de Tanque Galon/Litro'
                    placeholder='United States'
                    value={tarjeta.capacidadTanque}
                    onChange={(e) => setTarjeta({ ...tarjeta, capacidadTanque: Number(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='1ra Referencia'
                    placeholder='United States'
                    value={tarjeta.referencia1}
                    onChange={(e) => setTarjeta({ ...tarjeta, referencia1: e.target.value })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    fullWidth
                    label='2da Referencia'
                    placeholder='United States'
                    value={tarjeta.referencia2}
                  />
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    select
                    fullWidth
                    label='Métodos de Autorización'
                    placeholder='Autorizar por Tarjeta'
                    value={tarjeta.metodoAutorizacion}
                    onChange={(e) => setTarjeta({ ...tarjeta, metodoAutorizacion: Number(e.target.value) })}
                  >
                    <MenuItem value={1}>Autorizar por Tarjeta</MenuItem>
                    <MenuItem value={2}>Autorizar por Tag NFC</MenuItem>
                    <MenuItem value={3}>Autorizar por Tarjeta + QR</MenuItem>
                    <MenuItem value={0}>Todos</MenuItem>
                  </CustomTextField>
                </Grid>
                <Grid item xs={6}>
                  <CustomTextField
                    disabled
                    fullWidth
                    label='GPS'
                    placeholder='GPS'
                    value={tarjeta.tracker}
                  />
                </Grid>
                <Grid item xs={12} container direction="column" spacing={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={tarjeta.pedirPlaca}
                        onChange={(e) =>
                          setTarjeta({ ...tarjeta, pedirPlaca: e.target.checked })
                        }
                      />
                    }
                    label='Pedir Placa y Kilometraje al momento de consumir'
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <Button variant='contained' size='large' onClick={sendData}>
                      Guardar
                    </Button>
                    <div className='flex items-center'>
                      <Button variant='contained' size='large' className='mr-2 px-1'>
                        <i className='tabler-crown text-[20px]'></i>
                      </Button>
                      <Button variant='contained' size='large' className='mr-2 px-1'>
                        <i className='tabler-info-circle text-[20px]'></i>
                      </Button>
                      <Button variant='tonal' size='large' className='px-1'>
                        <i className='tabler-arrow-bar-to-up text-[20px]'></i>
                      </Button>
                    </div>
                  </div>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
        <Grid container spacing={4} className='mt-2'>
          <Grid item xs={8} md={8} lg={8} >
            <SupportTracker2
              serverMode={serverMode}
              headertitle='Disponibilidad de Combustible en Vehiculo'
              title='Total combustible'
              subheader={`${tarjeta.capacidadTanque || 0} capacidad de tanque`}
              total={String(formatNumber(tarjeta.cantidad_galon ?? 0))}
              series={[
                tarjeta.capacidadTanque > 0
                  ? ((tarjeta.cantidad_galon ?? 0) / tarjeta.capacidadTanque * 100)
                  : 0
              ]}
              percentageTitle='Combustible'
            />
          </Grid>
          <Grid item xs={4} md={4} lg={4}>
            <Card>
              <CardHeader
                title='Días de Consumo'
                subheader=''
                className='h-[100px]'
              />
              <CardContent className='flex flex-col gap-6 md:gap-[1.6875rem]'>
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    id='Monday'
                    checked={tarjeta.lunes}
                    onChange={() => setTarjeta({ ...tarjeta, lunes: !tarjeta.lunes })}
                    className='mr-2'
                  />
                  <label htmlFor='Monday'>Lunes</label>
                </div>
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    id='Tuesday'
                    checked={tarjeta.martes}
                    onChange={() => setTarjeta({ ...tarjeta, martes: !tarjeta.martes })}
                    className='mr-2'
                  />
                  <label htmlFor='Tuesday'>Martes</label>
                </div>
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    id='Wednesday'
                    checked={tarjeta.miercoles}
                    onChange={() => setTarjeta({ ...tarjeta, miercoles: !tarjeta.miercoles })}
                    className='mr-2'
                  />
                  <label htmlFor='Wednesday'>Miércoles</label>
                </div>
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    id='Thursday'
                    checked={tarjeta.jueves}
                    onChange={() => setTarjeta({ ...tarjeta, jueves: !tarjeta.jueves })}
                    className='mr-2'
                  />
                  <label htmlFor='Thursday'>Jueves</label>
                </div>
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    id='Friday'
                    checked={tarjeta.viernes}
                    onChange={() => setTarjeta({ ...tarjeta, viernes: !tarjeta.viernes })}
                    className='mr-2'
                  />
                  <label htmlFor='Friday'>Viernes</label>
                </div>
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    id='Saturday'
                    checked={tarjeta.sabado}
                    onChange={() => setTarjeta({ ...tarjeta, sabado: !tarjeta.sabado })}
                    className='mr-2'
                  />
                  <label htmlFor='Saturday'>Sábado</label>
                </div>
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    id='Sunday'
                    checked={tarjeta.domingo}
                    onChange={() => setTarjeta({ ...tarjeta, domingo: !tarjeta.domingo })}
                    className='mr-2'
                  />
                  <label htmlFor='Sunday'>Domingo</label>
                </div>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </div>
    </>
  )
}

export default FormValidationBasic
