'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import { useColorScheme, useTheme } from '@mui/material/styles'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'

// Types Imports

// Util Imports
import { rgbaToHex } from '@/utils/rgbaToHex'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'))

// const series =

type props = {
  Datos: any
  Total: number
  subtitulo: string
}

const BarChartDailyTraffic = ({ Datos, Total, subtitulo }: props) => {
  // Hook
  const theme = useTheme()
  const { mode } = useColorScheme()

  // Datos = [{ data: [40, 53, 66, 79, 92, 105, 118] }]

  // Vars
  const _mode = (mode === 'system' ? 'light' : mode) || 'light'

  const options: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        borderRadius: 5,
        columnWidth: '60%'
      }
    },
    legend: { show: false },
    tooltip: { enabled: false },
    dataLabels: { enabled: false },
    colors: [theme.palette.warning.main],
    states: {
      hover: {
        filter: { type: 'none' }
      },
      active: {
        filter: { type: 'none' }
      }
    },
    grid: {
      show: false,
      padding: {
        top: -10,
        left: 5,
        right: 8,
        bottom: 5
      }
    },
    xaxis: {
      categories: ['01', '02', '03', '04', '05', '06', '07'],
      axisTicks: { show: false },
      axisBorder: { show: false },
      tickPlacement: 'on',
      labels: {
        style: {
          colors: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.4)`),
          fontFamily: theme.typography.fontFamily,
          fontSize: theme.typography.body2.fontSize as string
        }
      }
    },
    yaxis: { show: false },
    responsive: [
      {
        breakpoint: 1459,
        options: {
          plotOptions: {
            bar: { columnWidth: '35%' }
          }
        }
      },
      {
        breakpoint: 1200,
        options: {
          plotOptions: {
            bar: { columnWidth: '20%' }
          }
        }
      }
    ]
  }

  return (
    <Card>
      <CardContent>
        <div className='flex items-start justify-between'>
          <div className='flex flex-col items-start'>
            <Typography variant='h4'>{Total}k</Typography>
            <Typography variant='subtitle2' color='text.secondary'>
              {subtitulo}
            </Typography>
          </div>
          {/* <Chip variant='tonal' color='success' label='+15%' size='small' /> */}
        </div>
        <AppReactApexCharts type='bar' height={195} series={Datos} options={options} />
      </CardContent>
    </Card>
  )
}

export default BarChartDailyTraffic
