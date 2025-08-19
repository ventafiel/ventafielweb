'use client'
import ButtonUpdateSorteo from '@/components/Comprobantes/ButtonUpdateSorteo'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { Card, CardContent, FormControlLabel, Grid, MenuItem, Switch, TextField, Typography } from '@mui/material'
import { GetParametrosInfo } from '@/libs/Sorteo/ParametrosRequest'
import { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

// import TextField from '@/@core/components/mui/TextField'

type ParametrosType = {
  empresaid?: number
  fecha_limite_sorteo_boletos?: Date
  fecha_limite_sorteo_instantaneo?: Date
  monto_minimo_instantaneo?: number
  secuencia_premio_actual?: number
  secuencia_premio_instantaneo?: number
  sorteo_imprime_boletos?: boolean
  sorteo_mensaje1?: string
  sorteo_mensaje2?: string
  sorteo_mensaje3?: string
  sorteo_mensaje4?: string
  sorteo_mensaje5?: string
  sorteo_mensaje_ganador1?: string
  sorteo_mensaje_ganador2?: string
  sorteo_mensaje_ganador3?: string
  sorteo_mensaje_ganador4?: string
  sorteo_mensaje_ganador5?: string
  sorteo_mensaje_perdedor1?: string
  sorteo_mensaje_perdedor2?: string
  sorteo_mensaje_perdedor3?: string
  sorteo_mensaje_perdedor4?: string
  sorteo_mensaje_perdedor5?: string
  usuarioid?: number
}

export default function Parametros() {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionHook(GetParametrosInfo, valor.empresaId)

  const [data] = useState({
    empresaid: 0,
    fecha_limite_sorteo_boletos: new Date(),
    fecha_limite_sorteo_instantaneo: new Date(),
    monto_minimo_instantaneo: 0,
    secuencia_premio_actual: 0,
    secuencia_premio_instantaneo: 0,
    sorteo_imprime_boletos: true,
    sorteo_mensaje1: '',
    sorteo_mensaje2: '',
    sorteo_mensaje3: '',
    sorteo_mensaje4: '',
    sorteo_mensaje5: '',
    sorteo_mensaje_ganador1: '',
    sorteo_mensaje_ganador2: '',
    sorteo_mensaje_ganador3: '',
    sorteo_mensaje_ganador4: '',
    sorteo_mensaje_ganador5: '',
    sorteo_mensaje_perdedor1: '',
    sorteo_mensaje_perdedor2: '',
    sorteo_mensaje_perdedor3: '',
    sorteo_mensaje_perdedor4: '',
    sorteo_mensaje_perdedor5: '',
    usuarioid: valor.usuarioid
  })

  type AddGeneralsDataProps = {
    data?: ParametrosType
  }

  const initialgenearlData: AddGeneralsDataProps['data'] = {
    empresaid: data.empresaid,
    fecha_limite_sorteo_boletos: data.fecha_limite_sorteo_boletos,
    fecha_limite_sorteo_instantaneo: data.fecha_limite_sorteo_instantaneo,
    monto_minimo_instantaneo: data.monto_minimo_instantaneo,
    secuencia_premio_actual: data.secuencia_premio_actual,
    secuencia_premio_instantaneo: data.secuencia_premio_instantaneo,
    sorteo_imprime_boletos: data.sorteo_imprime_boletos,
    sorteo_mensaje1: data.sorteo_mensaje1,
    sorteo_mensaje2: data.sorteo_mensaje2,
    sorteo_mensaje3: data.sorteo_mensaje3,
    sorteo_mensaje4: data.sorteo_mensaje4,
    sorteo_mensaje5: data.sorteo_mensaje5,
    sorteo_mensaje_ganador1: data.sorteo_mensaje_ganador1,
    sorteo_mensaje_ganador2: data.sorteo_mensaje_ganador2,
    sorteo_mensaje_ganador3: data.sorteo_mensaje_ganador3,
    sorteo_mensaje_ganador4: data.sorteo_mensaje_ganador4,
    sorteo_mensaje_ganador5: data.sorteo_mensaje_ganador5,
    sorteo_mensaje_perdedor1: data.sorteo_mensaje_perdedor1,
    sorteo_mensaje_perdedor2: data.sorteo_mensaje_perdedor2,
    sorteo_mensaje_perdedor3: data.sorteo_mensaje_perdedor3,
    sorteo_mensaje_perdedor4: data.sorteo_mensaje_perdedor4,
    sorteo_mensaje_perdedor5: data.sorteo_mensaje_perdedor5,
    usuarioid: valor.usuarioid
  }

  const [value, setValue] = useState<ParametrosType>(initialgenearlData)

  //const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setValue(x => ({ ...x, ...(DataRequest.data[0] as ParametrosType), usuarioid: valor.usuarioid }))
    }
  }, [DataRequest.data])

  // const formatDate = (date: string) => {
  //   if (!date) return ''

  //   const dateTime = new Date(date)

  //   const year = dateTime.getFullYear()
  //   const month = String(dateTime.getMonth() + 1).padStart(2, '0')
  //   const day = String(dateTime.getDate()).padStart(2, '0')
  //   const formattedDate = `${year}-${month}-${day}`

  //   return formattedDate
  // }

  // const formatDateToYYYYMMDD = (dateString: any) => {
  //   if (!dateString) return ''

  //   const dateTime = new Date(dateString)

  //   const year = dateTime.getFullYear()
  //   const month = String(dateTime.getMonth() + 1).padStart(2, '0')
  //   const day = String(dateTime.getDate()).padStart(2, '0')
  //   const formattedDate = `${month}/${Number(day) + 1}/${year}`

  //   return formattedDate
  // }

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={12} md={12} className='step-1'>
          <Card>
            <CardContent className='sm:!p-12'>
              <Typography variant='h4' component='h3' className='font-medium'>
                {TraduccionPages(useParams())?.Sorteo.ParametroTable.TituloPrincipal}
              </Typography>
              <br />
              <Grid container spacing={6}>
                <Grid item xs={12} sm={8} md={4}>
                  <TextField
                    label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputCompania}
                    fullWidth
                    select
                    value={valor.empresaName || ''}
                    disabled
                  >
                    <MenuItem value={valor.empresaName} key={valor.empresaName}>
                      {valor.empresaName}
                    </MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={8} md={4}>
                  <TextField
                    label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputSecPermisos}
                    fullWidth
                    type='Number'
                    value={value.secuencia_premio_instantaneo}
                    name='monto_calcular_puntos'
                    onChange={e => setValue({ ...value, secuencia_premio_instantaneo: Number(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={12} sm={8} md={4}>
                  <TextField
                    label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputSecuenciaInstantanea}
                    fullWidth
                    type='Number'
                    value={value.secuencia_premio_actual}
                    name='monto_calcular_puntos'
                    onChange={e => setValue({ ...value, secuencia_premio_actual: Number(e.target.value) })}
                  />
                </Grid>
              </Grid>
              <Grid container spacing={6} className='pt-2'>
                <Grid item xs={12} sm={8} md={4}>
                  <AppReactDatepicker
                    selected={value.fecha_limite_sorteo_instantaneo}
                    showYearDropdown
                    showMonthDropdown
                    onChange={(date: Date) => setValue({ ...value, fecha_limite_sorteo_instantaneo: date })}
                    placeholderText='YYYY-MM-DD'
                    dateFormat={'yyyy-MM-dd'}
                    customInput={
                      <TextField
                        value={value.fecha_limite_sorteo_instantaneo}
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputLimiteSorteo}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={8} md={4}>
                  <AppReactDatepicker
                    selected={value.fecha_limite_sorteo_boletos}
                    showYearDropdown
                    showMonthDropdown
                    onChange={(date: Date) => setValue({ ...value, fecha_limite_sorteo_boletos: date })}
                    placeholderText='YYYY-MM-DD'
                    dateFormat={'yyyy-MM-dd'}
                    customInput={
                      <TextField
                        value={value.fecha_limite_sorteo_boletos}
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputFechaLimite}
                        fullWidth
                      />
                    }
                  />
                </Grid>
                <Grid item xs={12} sm={8} md={4}>
                  <TextField
                    fullWidth
                    label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputMontoMinimo}
                    type='Number'
                    value={value.monto_minimo_instantaneo}
                    name='monto_calcular_puntos'
                    onChange={e => setValue({ ...value, monto_minimo_instantaneo: Number(e.target.value) })}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={12} md={12} className='sm:!p-10'>
          <Typography variant='h2' color='text.primary'>
            Líneas de Impresión
          </Typography>
          <Typography variant='subtitle1' className='font-medium' color='text.primary'>
            Línea para mensaje, mensaje de ganador y mensaje de perdedor
          </Typography>
        </Grid>

        <Grid item xs={12} sm={12} md={12} className='step-2'>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4} md={4}>
              <Card>
                <CardContent className='sm:!p-12'>
                  <Grid container spacing={6}>
                    <Grid item xs={12} sm={12} md={12}>
                      <Typography variant='h4' color='text.primary'>
                        Mensaje
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        fullWidth
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje + ' 1'}
                        type='Text'
                        name='monto_calcular_puntos'
                        value={value.sorteo_mensaje1 || ''}
                        onChange={e => setValue({ ...value, sorteo_mensaje1: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje + ' 2'}
                        fullWidth
                        type='Text'
                        name='monto_calcular_puntos'
                        value={value.sorteo_mensaje2 || ''}
                        onChange={e => setValue({ ...value, sorteo_mensaje2: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje + ' 3'}
                        fullWidth
                        type='Text'
                        name='monto_calcular_puntos'
                        value={value.sorteo_mensaje3 || ''}
                        onChange={e => setValue({ ...value, sorteo_mensaje3: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje + ' 4'}
                        fullWidth
                        type='Text'
                        name='monto_calcular_puntos'
                        value={value.sorteo_mensaje4 || ''}
                        onChange={e => setValue({ ...value, sorteo_mensaje4: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje + ' 5'}
                        fullWidth
                        name='monto_calcular_puntos'
                        value={value.sorteo_mensaje5 || ''}
                        onChange={e => setValue({ ...value, sorteo_mensaje5: e.target.value })}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4} md={4}>
              <Card>
                <CardContent className='sm:!p-12'>
                  <Grid container spacing={6}>
                    <Grid item xs={12} sm={12} md={12}>
                      <Typography variant='h4' color='text.primary'>
                        Ganador
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador + ' 1'}
                        fullWidth
                        type='Text'
                        value={value.sorteo_mensaje_ganador1 || ''}
                        name='sorteo_mensaje_ganador1'
                        onChange={e => setValue({ ...value, sorteo_mensaje_ganador1: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador + ' 2'}
                        type='Text'
                        fullWidth
                        value={value.sorteo_mensaje_ganador2 || ''}
                        name='sorteo_mensaje_ganador2'
                        onChange={e => setValue({ ...value, sorteo_mensaje_ganador2: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador + ' 3'}
                        fullWidth
                        type='Text'
                        value={value.sorteo_mensaje_ganador3 || ''}
                        name='sorteo_mensaje_ganador3'
                        onChange={e => setValue({ ...value, sorteo_mensaje_ganador3: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador + ' 4'}
                        fullWidth
                        value={value.sorteo_mensaje_ganador4 || ''}
                        name='sorteo_mensaje_ganador4'
                        onChange={e => setValue({ ...value, sorteo_mensaje_ganador4: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador + ' 5'}
                        fullWidth
                        value={value.sorteo_mensaje_ganador5 || ''}
                        name='sorteo_mensaje_ganador4'
                        onChange={e => setValue({ ...value, sorteo_mensaje_ganador5: e.target.value })}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4} md={4}>
              <Card>
                <CardContent className='sm:!p-12'>
                  <Grid container spacing={6}>
                    <Grid item xs={12} sm={12} md={12}>
                      <Typography variant='h4' color='text.primary'>
                        Perdedor
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor + ' 1'}
                        fullWidth
                        type='Text'
                        value={value.sorteo_mensaje_perdedor1 || ''}
                        name='sorteo_mensaje_perdedor1'
                        onChange={e => setValue({ ...value, sorteo_mensaje_perdedor1: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor + ' 2'}
                        fullWidth
                        type='Text'
                        value={value.sorteo_mensaje_perdedor2 || ''}
                        name='sorteo_mensaje_perdedor2'
                        onChange={e => setValue({ ...value, sorteo_mensaje_perdedor2: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor + ' 3'}
                        fullWidth
                        value={value.sorteo_mensaje_perdedor3 || ''}
                        name='sorteo_mensaje_perdedor3'
                        onChange={e => setValue({ ...value, sorteo_mensaje_perdedor3: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor + ' 4'}
                        fullWidth
                        value={value.sorteo_mensaje_perdedor4 || ''}
                        name='sorteo_mensaje_perdedor4'
                        onChange={e => setValue({ ...value, sorteo_mensaje_perdedor4: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12} sm={12} md={12}>
                      <TextField
                        label={TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor + ' 5'}
                        fullWidth
                        value={value.sorteo_mensaje_perdedor5 || ''}
                        name='sorteo_mensaje_perdedor5'
                        onChange={e => setValue({ ...value, sorteo_mensaje_perdedor5: e.target.value })}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
        <Grid container className='pt-5 px-9.5 justify-between'>
          <FormControlLabel
            control={
              <Switch
                defaultChecked
                checked={value?.sorteo_imprime_boletos}
                onChange={e => setValue({ ...value, sorteo_imprime_boletos: e.target.checked })}
              />
            }
            label='Imprimir Boletos'
          />
          <AccionPermisoWrapper accionId={ACTION_IDS.GUARDAR_PARAMETROS_SORTEO}>
            <ButtonUpdateSorteo data={value != null ? value : []} />
          </AccionPermisoWrapper>
        </Grid>
      </Grid>
    </>
  )
}
