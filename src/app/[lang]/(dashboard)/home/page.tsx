'use client'

import { useState, useEffect } from 'react'

import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'

import { getcardsdata } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'

// import { getServerMode } from '@core/utils/serverHelpers'
import ClientesListTable from '@/components/LoyaltyComponents/Clientes/TableClientes'

export default function Loyalti() {
  const datarequest = UseFidelizacionRequestApi(getcardsdata)
  const theme = useTheme()

  const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

  console.log(datarequest.data)

  // const [data, setData] = useState({ ...datarequest.data })
  // const [data, setData] = useState({ ...datarequest.data })
  // Inicializa el estado `data` con los datos de `datarequest.data`
  const [data, setData] = useState(() => ({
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
    }
  }))

  useEffect(() => {
    setData({ ...datarequest.data })
  }, [datarequest.data])

  console.log(data.puntos_Consumidos)

  let objeto: { [key: string]: number } = data.array_Emitidos

  const seriesDataEmitidos = [
    {
      data: [] as number[]
    }
  ]

  for (const key in objeto) {
    if (objeto.hasOwnProperty(key)) {
      seriesDataEmitidos[0].data.push(objeto[key])
    }
  }

  objeto = data.array_Pendientes

  const seriesDataPendientes = [
    {
      data: [] as number[]
    }
  ]

  for (const key in objeto) {
    if (objeto.hasOwnProperty(key)) {
      seriesDataPendientes[0].data.push(objeto[key])
    }
  }

  const porcentajeEmitidos: number = data.puntos_Consumidos ?? 0

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaYearlySalesChart
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total={data.puntos_Emitidos}
            Porcertanje={data.porcentaje_Emitidos}
            series={seriesDataEmitidos}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            series={seriesData}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Cantidad de Clientes'
            subtitle='Ultima Semana'
            stats='24.67k'
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText='+24.67%'
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineChartProfit
            title='Puntos Pendientes'
            subheader='Ultimo Mes'
            Total={data.puntos_Pendientes}
            Porcertanje={data.porcentaje_Pendientes}
            seriesData={seriesDataPendientes}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title='Puntos Pendientes'
            subheader='Ultimo Mes'
            Total={data.puntos_Consumidos}
            Porcertanje={porcentajeEmitidos}
            chartColor={[theme.palette.warning.main]}
          />
        </Grid>
        <Grid item xs={12}>
          <ClientesListTable />
          <ClientesListTable />
        </Grid>
      </Grid>
    </div>
  )
}
