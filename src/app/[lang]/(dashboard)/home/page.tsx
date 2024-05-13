/* eslint-disable */
'use client'

import { useState, useEffect } from 'react'
import { Values } from '@/libs/InfoLogin/InfoGeneral'
import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'

import { getcardsdata } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import { AuthInfo } from '@/libs/LoginApi/LoginRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import ClientesListTable from '@/components/LoyaltyComponents/Clientes/TableClientes'
import { useSearchParams } from 'next/navigation'

export default function Loyalti() {
  const searchParams = useSearchParams()

  useEffect(() => {
    //const url = `${searchParams}`
    // You can now use the current URL
    // ...
  }, [searchParams])

  const datarequest = UseFidelizacionRequestApi(getcardsdata)
  const infoData = UseFidelizacionRequestApi(AuthInfo, searchParams)
  const theme = useTheme()

  let ValuesGeneral = []

  const SaveData = (val: any) => {
    ValuesGeneral = Values.map(element => {
      ;(element.clientcode = val.clientcode),
        (element.clienteId = val.clienteId),
        (element.companycode = val.companycode),
        (element.empresaId = val.empresaId),
        (element.empresaName = val.empresaName),
        (element.rnc = val.rnc),
        (element.tipoUsuariO = val.tipoUsuariO)
    })
  }
  SaveData(infoData.data)

  const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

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
    if (datarequest.data && typeof datarequest.data === 'object') {
      setData(prevState => ({ ...prevState, ...datarequest.data }))
    }
  }, [datarequest.data])

  // console.log(data.puntos_Consumidos)

  let objeto: { [key: string]: number } = data.array_Emitidos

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

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaYearlySalesChart
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total={Number(data.puntos_Emitidos)}
            Porcertanje={Number(data.porcentaje_Emitidos)}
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
            Total={data.puntos_Consumidos.toString()}
            Porcertanje={porcentajeEmitidos.toString()}
            chartColor={[theme.palette.warning.main]}
          />
        </Grid>
        <Grid item xs={12}>
          <ClientesListTable />
        </Grid>
      </Grid>
    </div>
  )
}
