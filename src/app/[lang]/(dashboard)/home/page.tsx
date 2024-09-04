/* eslint-disable */
'use client'

import { useState, useEffect } from 'react'

import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'

import { getcardsdata } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import ClientesListTable from '@/components/LoyaltyComponents/Clientes/TableClientes'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

//TOUR
import { TourProvider } from '@reactour/tour'
import { fidelizacionSteps } from '@/app/[lang]/(dashboard)/home/steps'

export default function Loyalti() {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const datarequest = UseFidelizacionRequestApi(getcardsdata, valor.empresaId)
  // const datarequest = UseFidelizacionRequestApi(getcardsdata)
  const theme = useTheme()

  const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

  // const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

  const [data, setData] = useState({
    puntos_Emitidos: 0,
    porcentaje_Emitidos: 0,
    array_Emitidos: {
      week1: 0,
      week2: 0,
      week3: 0,
      week4: 0,
      week5: 0
    },
    puntos_Pendientes: 0,
    porcentaje_Pendientes: 0,
    array_Pendientes: {
      week1: 0,
      week2: 0,
      week3: 0,
      week4: 0,
      week5: 0
    },
    puntos_Consumidos: 0,
    porcentaje_Consumidos: 0,
    array_Consumidos: {
      week1: 0,
      week2: 0,
      week3: 0,
      week4: 0,
      week5: 0
    },
    porcentaje_Nuevos_Clientes: 0,
    nuevos_clientesUltimaSemana: 0
  })

  useEffect(() => {
    if (datarequest.data && typeof datarequest.data === 'object') {
      setData(prevState => ({ ...prevState, ...datarequest.data }))
    }
  }, [datarequest.data])

  // console.log(data.puntos_Consumidos)

  let objeto: { [key: string]: number } = data.array_Emitidos
  // let objeto: { [key: string]: number } = data.array_Emitidos

  const seriesDataEmitidos = [
    {
      data: Object.values(objeto)
    }
  ]

  objeto = data.array_Pendientes

  const seriesDataPendientes = [
    {
      data: Object.values(objeto)
    }
  ]

  const porcentajeEmitidos: number = data.puntos_Consumidos ?? 0

  const sizes = {
    bottom: 0,
    left: 0,
    right: 0,
    height: 0,
    top: 0,
    width: 0,
    x: 0,
    y: 0
  }

  return (
    <div>
      <TourProvider steps={fidelizacionSteps}>
        <Grid container spacing={6}>
          <Grid item xs={12} sm={6} md={4} lg={3} className='step-1'>
            <LineAreaYearlySalesChart
              title={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosEmitidos.titulo}
              subheader={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosEmitidos.Subtitulo}
              Total={Number(data.puntos_Emitidos)}
              Porcertanje={Number(data.porcentaje_Emitidos)}
              series={seriesDataEmitidos}
              height='100%'
              width='100%'
            />
          </Grid>

          {/* <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            series={seriesData}
          />
        </Grid> */}
          <Grid item xs={12} sm={6} md={4} lg={2.5}>
            <LineChartProfit
              title={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosPendientes.titulo}
              subheader={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosPendientes.Subtitulo}
              Total={data.puntos_Pendientes}
              Porcertanje={data.porcentaje_Pendientes}
              seriesData={seriesDataPendientes}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <CardStatVertical
              title={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartCantidadClientes.titulo}
              subtitle={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartCantidadClientes.Subtitulo}
              stats={String(data.nuevos_clientesUltimaSemana)}
              avatarColor='success'
              avatarIcon='tabler-currency-dollar'
              avatarSkin='light'
              avatarSize={44}
              avatarIconSize={28}
              chipText={String(data.porcentaje_Nuevos_Clientes)}
              chipColor='success'
              chipVariant='tonal'
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={1.5}>
            {/* <RadialBarChart
            title={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosPendientes.titulo}
            subheader={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosPendientes.Subtitulo}
            Total={data.puntos_Consumidos.toString()}
            Porcertanje={porcentajeEmitidos.toString()}
            chartColor={[theme.palette.warning.main]}
          /> */}
            <LineChartProfit
              title={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosPendientes.titulo}
              subheader={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.chartPuntosPendientes.Subtitulo}
              Total={data.puntos_Pendientes}
              Porcertanje={data.porcentaje_Pendientes}
              seriesData={seriesDataPendientes}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <RadialBarChart
              title='Consumos'
              subheader='Consumo del mes'
              Total={data.puntos_Consumidos.toString()}
              Porcertanje={data.porcentaje_Consumidos.toString()}
              chartColor={[theme.palette.warning.main]}
            />
          </Grid>
          <Grid item xs={12}>
            <ClientesListTable params={useParams()} />
          </Grid>
        </Grid>
      </TourProvider>
    </div>
  )
}
