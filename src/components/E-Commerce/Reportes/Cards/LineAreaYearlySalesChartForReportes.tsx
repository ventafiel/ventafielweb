'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import { useTheme } from '@mui/material/styles'

import type { ApexOptions } from 'apexcharts'

// import { getcardsdata } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// Third-party Imports

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('react-apexcharts'), { ssr: false })

type Props = {
  title: string
  subheader: string
  Total?: number
  TotalString?: string
  Porcertanje?: number
  series: Array<{ data: number[] }>
  width?: string
  height?: string
}

const LineAreaYearlySalesChart = ({ title, subheader, Total, Porcertanje, series, height, width,TotalString }: Props) => {
  // const data = {
  //   title: 'Puntos Emitidos',
  //   subheader: 'Ultimo mes',
  //   Total: 0,
  //   Porcertanje: 0
  // }

  // const datarequest = UseFidelizacionRequestApi(getcardsdata)

  // data.Total = datarequest.data.puntos_Emitidos
  // data.Porcertanje = datarequest.data.porcentaje_Emitidos

  // const objeto: { [key: string]: number } = datarequest.data.array_Emitidos

  // const seriesData = [
  //   {
  //     data: [] as number[]
  //   }
  // ]

  // // Recorre `objeto` y agrega sus valores a `seriesData[0].data`
  // for (const key in objeto) {
  //   if (objeto.hasOwnProperty(key)) {
  //     seriesData[0].data.push(objeto[key])
  //   }
  // }

  // Hooks
  const theme = useTheme()

  // Vars
  const successColor = theme.palette.success.main

  const options: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false },
      sparkline: { enabled: true }
    },
    tooltip: { enabled: false },
    dataLabels: { enabled: false },
    stroke: {
      width: 2,
      curve: 'smooth'
    },
    grid: {
      show: false,
      padding: {
        top: 10,
        bottom: 15
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityTo: 0,
        opacityFrom: 1,
        shadeIntensity: 1,
        stops: [0, 100],
        colorStops: [
          [
            {
              offset: 0,
              opacity: 0.4,
              color: successColor
            },
            {
              opacity: 0,
              offset: 100,
              color: theme.palette.background.paper
            }
          ]
        ]
      }
    },
    theme: {
      monochrome: {
        enabled: true,
        shadeTo: 'light',
        shadeIntensity: 1,
        color: successColor
      }
    },
    xaxis: {
      labels: { show: false },
      axisTicks: { show: false },
      axisBorder: { show: false }
    },
    yaxis: { show: false }
  }

  return (
    <Card style={{ height: height, width: width }}>
      <CardHeader title={title} subheader={subheader} className='pbe-0' />
      <AppReactApexCharts type='area' height={84} width='100%' options={options} series={series} />
      <CardContent className='flex flex-col pbs-0'>
        <div className='flex items-center justify-between flex-wrap gap-x-4 gap-y-0.5'>
          <Typography variant='h4' color='text.primary'>
          {Total !== null && Total !== undefined ? Total : TotalString}
          </Typography>
          <Typography variant='body2' color='error.main'>
            {Porcertanje}%
          </Typography>
        </div>
      </CardContent>
    </Card>
  )
}

export default LineAreaYearlySalesChart
