'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import { useTheme } from '@mui/material/styles'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

// const series = [{ data: [40, 20, 65, 50] }]

type Props = {
  title: string
  Subtitulo: string
  series: Array<{ data: number[] }>
  total: number
}

const LineAreaDailySalesChart2 = ({ title, series, Subtitulo, total }: Props) => {
  // Hook
  const theme = useTheme()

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
        bottom: 20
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
              color: theme.palette.success.main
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
        color: theme.palette.success.main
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
    <Card style={{ padding: '20px', maxWidth: '400px', height: '300px' }}>
      <CardHeader title={title} style={{ paddingBottom: '4px' }} />
      <CardContent style={{ paddingBottom: '4px' }}>
        <Typography>{Subtitulo}</Typography>
        <Typography variant='h5'>$ {total}</Typography>
      </CardContent>
      <AppReactApexCharts type='area' height={88} series={series} options={options} />
    </Card>
  )
}

export default LineAreaDailySalesChart2
