'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import { useColorScheme, useTheme } from '@mui/material/styles'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'

// Types Imports
// import type { SystemMode } from '@core/types'
// import { getcardsdata } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// Util Imports
import { rgbaToHex } from '@/utils/rgbaToHex'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

// Vars
// const series = [{ data: [0, 19, 7, 27, 15, 40] }]

type Props = {
  title: string
  subheader: string
  Total: number
  Porcertanje: number
  seriesData: Array<{ data: number[] }>
}

const LineChartProfit = ({ title, subheader, Total, Porcertanje, seriesData }: Props) => {
  // Hooks
  const theme = useTheme()
  const { mode } = useColorScheme()

  // const data = {
  //   title: 'Puntos Pendientes',
  //   subheader: 'Ultimo mes',
  //   Total: 0,
  //   Porcertanje: 0
  // }

  // const datarequest = UseFidelizacionRequestApi(getcardsdata)

  // data.Total = datarequest.data.puntos_Pendientes
  // data.Porcertanje = datarequest.data.porcentaje_Pendientes

  // const objeto: { [key: string]: number } = datarequest.data.array_Pendientes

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

  // Vars
  const _mode = (mode === 'system' ? serverMode : mode) || serverMode
  const infoColor = theme.palette.info.main

  const options: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    tooltip: { enabled: false },
    grid: {
      strokeDashArray: 6,
      borderColor: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.12)`),
      xaxis: {
        lines: { show: true }
      },
      yaxis: {
        lines: { show: false }
      },
      padding: {
        top: -20,
        left: -5,
        right: 10,
        bottom: -10
      }
    },
    stroke: {
      width: 3,
      lineCap: 'butt',
      curve: 'straight'
    },
    colors: [infoColor],
    markers: {
      size: 4,
      strokeWidth: 3,
      colors: infoColor,
      strokeColors: 'transparent',
      discrete: [
        {
          size: 5.5,
          seriesIndex: 0,
          strokeColor: infoColor,
          fillColor: theme.palette.background.paper,
          dataPointIndex: seriesData[0].data.length - 1
          dataPointIndex: seriesData[0].data.length - 1
        }
      ]
    },
    xaxis: {
      labels: { show: false },
      axisTicks: { show: false },
      axisBorder: { show: false }
    },
    yaxis: {
      labels: { show: false }
    },
    responsive: [
      {
        breakpoint: theme.breakpoints.values.lg,
        options: {
          chart: { height: 68 }
        }
      },
      {
        breakpoint: theme.breakpoints.values.md,
        options: {
          chart: { height: 98 }
        }
      },
      {
        breakpoint: 430,
        options: {
          chart: { height: 114 }
        }
      }
    ]
  }

  return (
    <Card style={{ height: '250px' }}>
      <CardHeader title={data.title} subheader={data.subheader} className='pbe-0' />
      <CardContent className='flex flex-col gap-3 pbs-3'>
        <AppReactApexCharts type='line' height={68} width='100%' options={options} series={seriesData} />
        <AppReactApexCharts type='line' height={68} width='100%' options={options} series={seriesData} />
        <div className='flex items-center justify-between flex-wrap gap-x-4 gap-y-0.5'>
          <Typography variant='h4' color='text.primary'>
            {data.Total}
          </Typography>
          <Typography variant='body2' color='success.main'>
            {data.Porcertanje}
          </Typography>
        </div>
      </CardContent>
    </Card>
  )
}

export default LineChartProfit
