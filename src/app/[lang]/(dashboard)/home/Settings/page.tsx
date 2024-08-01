'use client'
import React, { useEffect, useState } from 'react'

import { CardContent, Card, Grid, Typography, MenuItem } from '@mui/material'

import classNames from 'classnames'
import useMediaQuery from '@mui/material/useMediaQuery'

// Use `import type` for imports that are only used as types
import type { Theme } from '@mui/material/styles'

import TextField from '@/@core/components/mui/TextField'

// Local imports
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { GetConfiguracionEmpresa } from '@/libs/FidelizacionApi/FidelizacionConfiguracionRequestApi'
import ButtonUpdateEmpresa from '@/components/utils/buttonUpdateEmpresa'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

const Page = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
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
    imprime_boletos: false
  })

  useEffect(() => {
    if (datacompany.data && typeof datacompany.data === 'object') {
      setData(prevState => ({ ...prevState, ...datacompany.data }))
    }
  }, [datacompany.data])

  type AddGeneralsData = {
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
    empresaid: valor.empresaId
  }

  const [value, setValue] = useState<AddGeneralsData>(initialgenearlData)

  useEffect(() => {
    if (datacompany.data && typeof datacompany.data === 'object') {
      setValue(prevState => ({ ...prevState, ...datacompany.data }))
    }
  }, [datacompany.data])

  const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const handleSelectChange = (e: any) => {
    const newValue = e.target.value === 'Si' ? true : false

    setValue({ ...value, imprime_boletos: newValue })
  }

  const formatDate = (date: string) => {
    if (!date) return ''

    const dateTime = new Date(date)

    const year = dateTime.getFullYear()
    const month = String(dateTime.getMonth() + 1).padStart(2, '0')
    const day = String(dateTime.getDate()).padStart(2, '0')
    const formattedDate = `${year}-${month}-${day}`

    return formattedDate
  }

  const formatDateToYYYYMMDD = (dateString: any) => {
    if (!dateString) return ''

    const dateTime = new Date(dateString)

    const year = dateTime.getFullYear()
    const month = String(dateTime.getMonth() + 1).padStart(2, '0')
    const day = String(dateTime.getDate()).padStart(2, '0')
    const formattedDate = `${month}/${Number(day) + 1}/${year}`

    return formattedDate
  }

  return (
    <Card>
      <CardContent className='sm:!p-12'>
        <Grid>
          <h2>
            {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ConfiguracionFidelizacion}
          </h2>
        </Grid>
        <br />
        <Grid item xs={12}>
          <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Sucursal}
              </Typography>
              <TextField
                select
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.nombre || ''}
                disabled
              >
                <MenuItem value={value.nombre} key={value.nombre}>
                  {value.nombre}
                </MenuItem>
              </TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {
                  TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                    .Montoparacalcularpuntos
                }{' '}
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.monto_calcular_puntos || 0}
                name='monto_calcular_puntos'
                onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {
                  TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                    .Cantidaddepuntosregalar
                }
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value.cantidad_punto_regalar}
                onChange={e => setValue({ ...value, cantidad_punto_regalar: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.PuntosporReferimiento}
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.puntos_referimiento || 0}
                onChange={e => setValue({ ...value, puntos_referimiento: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ValordeCadaPunto}
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.puntos_valor || 0}
                onChange={e => setValue({ ...value, puntos_valor: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {
                  TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                    .MontoparaEmitirBoletos
                }
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value.boletos_monto}
                onChange={e => setValue({ ...value, boletos_monto: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ImprimirTotaldePuntos}
              </Typography>
              <TextField
                select
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.imprimir_Total_puntos == true ? 'Si' : 'No' || ''}
                onChange={e => setValue({ ...value, imprimir_Total_puntos: e.target.value == 'Si' ? true : false })}
              >
                <MenuItem
                  value={value.imprimir_Total_puntos == true ? 'Si' : 'Si'}
                  key={String(value.imprimir_Total_puntos)}
                >
                  {value.imprimir_Total_puntos == true ? 'Si' : 'Si'}
                </MenuItem>
                <MenuItem
                  value={value.imprimir_Total_puntos == true ? 'No' : 'No'}
                  key={String(value.imprimir_Total_puntos)}
                >
                  {value.imprimir_Total_puntos == true ? 'No' : 'No'}
                </MenuItem>
              </TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {
                  TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                    .CantidadDeBoletosEmitir
                }
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value.boletos_cantidad}
                onChange={e => setValue({ ...value, boletos_cantidad: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {
                  TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                    .FechaParaLimpiarPuntos
                }
              </Typography>
              <TextField
                type='date'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={formatDate(value?.fecha_limpiar_puntos ?? '')}
                onChange={e => setValue({ ...value, fecha_limpiar_puntos: formatDateToYYYYMMDD(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.RedimirBoletos}
              </Typography>
              <TextField
                select
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.redimir_boletos == true ? 'Si' : 'No' || ''}
                onChange={e => setValue({ ...value, redimir_boletos: e.target.value == 'Si' ? true : false })}
              >
                <MenuItem value={value.redimir_boletos == true ? 'Si' : 'Si'} key={String(value.redimir_boletos)}>
                  {value.redimir_boletos == true ? 'Si' : 'Si'}
                </MenuItem>
                <MenuItem value={value.redimir_boletos == true ? 'No' : 'No'} key={String(value.redimir_boletos)}>
                  {value.redimir_boletos == true ? 'No' : 'No'}
                </MenuItem>
              </TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.DiasParaVencer}
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.dias_vencer_puntos || 0}
                onChange={e => setValue({ ...value, dias_vencer_puntos: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {
                  TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion
                    .PuntosParaGenerarBoletos
                }
              </Typography>
              <TextField
                type='Number'
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value?.generar_boletos_puntos || 0}
                onChange={e => setValue({ ...value, generar_boletos_puntos: Number(e.target.value) })}
              ></TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
                {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ImprimirBoletos}
              </Typography>
              <TextField
                select
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value.imprime_boletos ? 'Si' : 'No'}
                onChange={handleSelectChange}
              >
                <MenuItem value='Si'>Si</MenuItem>
                <MenuItem value='No'>No</MenuItem>
              </TextField>
            </div>

            <div className='flex flex-col gap-2'>
              <br />
              <ButtonUpdateEmpresa data={value} />
            </div>
          </div>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default Page
