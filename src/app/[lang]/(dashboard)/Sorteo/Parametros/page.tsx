'use client'
import ButtonUpdateSorteo from '@/components/Comprobantes/ButtonUpdateSorteo'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { Card, CardContent, Grid, MenuItem, Typography } from '@mui/material'
import { GetParametrosInfo } from '@/libs/Sorteo/ParametrosRequest'
import { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomTextField from '@/@core/components/mui/TextField'

type ParametrosType = {
  empresaid?: number
  fecha_limite_sorteo_boletos?: Date
  fecha_limite_sorteo_instantaneo?: Date
  monto_minimo_instantaneo?: number
  secuencia_premio_actual?: number
  secuencia_premio_instantaneo?: number
  sorteo_imprime_boletos?: boolean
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
}

export default function Parametros() {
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
    sorteo_mensaje_ganador1: '',
    sorteo_mensaje_ganador2: '',
    sorteo_mensaje_ganador3: '',
    sorteo_mensaje_ganador4: '',
    sorteo_mensaje_ganador5: '',
    sorteo_mensaje_perdedor1: '',
    sorteo_mensaje_perdedor2: '',
    sorteo_mensaje_perdedor3: '',
    sorteo_mensaje_perdedor4: '',
    sorteo_mensaje_perdedor5: ''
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
    sorteo_mensaje_ganador1: data.sorteo_mensaje_ganador1,
    sorteo_mensaje_ganador2: data.sorteo_mensaje_ganador2,
    sorteo_mensaje_ganador3: data.sorteo_mensaje_ganador3,
    sorteo_mensaje_ganador4: data.sorteo_mensaje_ganador4,
    sorteo_mensaje_ganador5: data.sorteo_mensaje_ganador5,
    sorteo_mensaje_perdedor1: data.sorteo_mensaje_perdedor1,
    sorteo_mensaje_perdedor2: data.sorteo_mensaje_perdedor2,
    sorteo_mensaje_perdedor3: data.sorteo_mensaje_perdedor3,
    sorteo_mensaje_perdedor4: data.sorteo_mensaje_perdedor4,
    sorteo_mensaje_perdedor5: data.sorteo_mensaje_perdedor5
  }

  const [value, setValue] = useState<ParametrosType>(initialgenearlData)

  //const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setValue(x => ({ ...x, ...(DataRequest.data[0] as ParametrosType) }))
    }
  }, [DataRequest.data])

  return (
    <Card>
      <CardContent className='sm:!p-12'>
        <Typography variant='h4' component='h3' className='text-center font-medium'>
          {TraduccionPages(useParams())?.Sorteo.ParametroTable.TituloPrincipal}
        </Typography>
        <Typography variant='h4' component='h3' className='text-center font-medium'>
          {TraduccionPages(useParams())?.Sorteo.ParametroTable.TituloPrincipal}
        </Typography>
        <br />
        <Grid container spacing={6}>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputCompania}
            </Typography>
            <CustomTextField fullWidth select value={valor.empresaName || ''} disabled>
              <MenuItem value={valor.empresaName} key={valor.empresaName}>
                {valor.empresaName}
              </MenuItem>
            </CustomTextField>
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputSecPermisos}
            </Typography>
            <CustomTextField
              fullWidth
              type='Number'
              value={value.secuencia_premio_instantaneo}
              name='monto_calcular_puntos'
              onChange={e => setValue({ ...value, secuencia_premio_instantaneo: Number(e.target.value) })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputSecuenciaInstantanea}
            </Typography>
            <CustomTextField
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
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputLimiteSorteo}
            </Typography>
            <AppReactDatepicker
              selected={value.fecha_limite_sorteo_instantaneo}
              showYearDropdown
              showMonthDropdown
              onChange={(date: Date) => setValue({ ...value, fecha_limite_sorteo_instantaneo: date })}
              placeholderText='YYYY-MM-DD'
              dateFormat={'yyyy-MM-dd'}
              customInput={<CustomTextField value={value.fecha_limite_sorteo_instantaneo} fullWidth />}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputFechaLimite}
            </Typography>
            <AppReactDatepicker
              selected={value.fecha_limite_sorteo_boletos}
              showYearDropdown
              showMonthDropdown
              onChange={(date: Date) => setValue({ ...value, fecha_limite_sorteo_boletos: date })}
              placeholderText='YYYY-MM-DD'
              dateFormat={'yyyy-MM-dd'}
              customInput={<CustomTextField value={value.fecha_limite_sorteo_boletos} fullWidth />}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputMontoMinimo}
            </Typography>
            <CustomTextField
              fullWidth
              type='Number'
              value={value.monto_minimo_instantaneo}
              name='monto_calcular_puntos'
              onChange={e => setValue({ ...value, monto_minimo_instantaneo: Number(e.target.value) })}
            />
          </Grid>
        </Grid>
      </CardContent>
      <CardContent className='sm:!px-12 sm:!pb-12'>
        <Typography variant='h4' component='h3' className='text-center font-medium'>
          {TraduccionPages(useParams())?.Sorteo.ParametroTable.TituloSecundario}
        </Typography>
        <br />
        <Grid container spacing={6}>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje} 1:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={'' || ''}
              name='monto_calcular_puntos'

              //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador} 1:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={value.sorteo_mensaje_ganador1 || ''}
              name='sorteo_mensaje_ganador1'
              onChange={e => setValue({ ...value, sorteo_mensaje_ganador1: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor} 1:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={value.sorteo_mensaje_perdedor1 || ''}
              name='sorteo_mensaje_perdedor1'
              onChange={e => setValue({ ...value, sorteo_mensaje_perdedor1: e.target.value })}
            />
          </Grid>
        </Grid>
        <Grid container spacing={6} className='pt-2'>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje} 2:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={'' || ''}
              name='monto_calcular_puntos'

              //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador} 2:
            </Typography>
            <CustomTextField
              type='Text'
              fullWidth
              value={value.sorteo_mensaje_ganador2 || ''}
              name='sorteo_mensaje_ganador2'
              onChange={e => setValue({ ...value, sorteo_mensaje_ganador2: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor} 2:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={value.sorteo_mensaje_perdedor2 || ''}
              name='sorteo_mensaje_perdedor2'
              onChange={e => setValue({ ...value, sorteo_mensaje_perdedor2: e.target.value })}
            />
          </Grid>
        </Grid>
        <Grid container spacing={6} className='pt-2'>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje} 3:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={'' || ''}
              name='monto_calcular_puntos'

              //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador} 3:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={value.sorteo_mensaje_ganador3 || ''}
              name='sorteo_mensaje_ganador3'
              onChange={e => setValue({ ...value, sorteo_mensaje_ganador3: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor} 3:
            </Typography>
            <CustomTextField
              fullWidth
              value={value.sorteo_mensaje_perdedor3 || ''}
              name='sorteo_mensaje_perdedor3'
              onChange={e => setValue({ ...value, sorteo_mensaje_perdedor3: e.target.value })}
            />
          </Grid>
        </Grid>
        <Grid container spacing={6} className='pt-2'>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje} 4:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={'' || ''}
              name='monto_calcular_puntos'
              //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador} 3:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={value.sorteo_mensaje_ganador3 || ''}
              name='sorteo_mensaje_ganador3'
              onChange={e => setValue({ ...value, sorteo_mensaje_ganador3: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor} 3:
            </Typography>
            <CustomTextField
              fullWidth
              value={value.sorteo_mensaje_perdedor3 || ''}
              name='sorteo_mensaje_perdedor3'
              onChange={e => setValue({ ...value, sorteo_mensaje_perdedor3: e.target.value })}
            />
          </Grid>
        </Grid>
        <Grid container spacing={6} className='pt-2'>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje} 4:
            </Typography>
            <CustomTextField
              fullWidth
              type='Text'
              value={'' || ''}
              name='monto_calcular_puntos'

              //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador} 4:
            </Typography>
            <CustomTextField
              fullWidth
              value={value.sorteo_mensaje_ganador4 || ''}
              name='sorteo_mensaje_ganador4'
              onChange={e => setValue({ ...value, sorteo_mensaje_ganador4: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor} 4:
            </Typography>
            <CustomTextField
              fullWidth
              value={value.sorteo_mensaje_perdedor4 || ''}
              name='sorteo_mensaje_perdedor4'
              onChange={e => setValue({ ...value, sorteo_mensaje_perdedor4: e.target.value })}
            />
          </Grid>
        </Grid>
        <Grid container spacing={6} className='pt-2'>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaDeMensaje} 5:
            </Typography>
            <CustomTextField
              fullWidth
              value={'' || ''}
              name='monto_calcular_puntos'

              //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaGanador} 5:
            </Typography>
            <CustomTextField
              fullWidth
              value={value.sorteo_mensaje_ganador5 || ''}
              name='sorteo_mensaje_ganador4'
              onChange={e => setValue({ ...value, sorteo_mensaje_ganador5: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputsLineaPerdedor} 5:
            </Typography>
            <CustomTextField
              fullWidth
              value={value.sorteo_mensaje_perdedor5 || ''}
              name='sorteo_mensaje_perdedor5'
              onChange={e => setValue({ ...value, sorteo_mensaje_perdedor5: e.target.value })}
            />
          </Grid>
        </Grid>
        <Grid container spacing={6} className='pt-2 justify-center'>
          <Grid item xs={12} sm={8} md={4}>
            <Typography className='font-medium' color='text.primary'>
              {TraduccionPages(useParams())?.Sorteo.ParametroTable.inputImprimir}
            </Typography>
            <CustomTextField
              fullWidth
              select
              value={value.sorteo_imprime_boletos == true ? 'Si' : 'No' || ''}
              onChange={e => setValue({ ...value, sorteo_imprime_boletos: e.target.value == 'Si' ? true : false })}
            >
              <MenuItem
                value={value.sorteo_imprime_boletos == true ? 'Si' : 'Si'}
                key={String(value.sorteo_imprime_boletos)}
              >
                {value.sorteo_imprime_boletos == true ? 'Si' : 'Si'}
              </MenuItem>
              <MenuItem
                value={value.sorteo_imprime_boletos == true ? 'No' : 'No'}
                key={String(value.sorteo_imprime_boletos)}
              >
                {value.sorteo_imprime_boletos == true ? 'No' : 'No'}
              </MenuItem>
            </CustomTextField>
          </Grid>
        </Grid>
        <Grid container className='pt-10 justify-center'>
          <Grid>
            <ButtonUpdateSorteo data={value != null ? value : []} />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
