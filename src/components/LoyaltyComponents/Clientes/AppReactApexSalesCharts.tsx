'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import { useColorScheme, useTheme } from '@mui/material/styles'
import { rgbaToHex } from '@/utils/rgbaToHex'

import type { SystemMode } from '@core/types'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

type Props = {
  title: string
  subheader: string
  series: Array<{ data: number[] }>
  serverMode: SystemMode
}

// Vars
// const series = [{ data: [77, 55, 23, 43, 77, 55, 89] }]

const AppReactApexSalesCharts = ({ serverMode, title, subheader, series }: Props) => {

    type ApexChartSeries = NonNullable<ApexOptions['series']>
    type ApexChartSeriesData = Exclude<ApexChartSeries[0], number>

  // Hooks
  const theme = useTheme()
  const { mode } = useColorScheme()

  const _mode = (mode === 'system' ? serverMode : mode) || serverMode
  const disabledText = rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.4)`)
  const colors = Array(9).fill(rgbaToHex(`rgba(255, 159, 67, 0.16)`))
  const max = Math.max(...((series[0] as ApexChartSeriesData).data as number[]))
  const seriesIndex = ((series[0] as ApexChartSeriesData).data as number[]).indexOf(max)

  const finalColors = colors.map((color, i) =>
    seriesIndex === i ? theme.palette.warning.main : color
  )

  // Vars

  const options: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        distributed: true,
        columnWidth: '33%',
        borderRadiusApplication: 'end',
        dataLabels: { position: 'top' }
      }
    },
    legend: { show: false },
    tooltip: { enabled: false },
    dataLabels: {
      offsetY: -11,
      formatter: val => `${val}k`,
      style: {
        fontWeight: 500,
        colors: [rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.9)`)],
        fontSize: theme.typography.body1.fontSize as string
      }
    },
    colors,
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
        top: -19,
        left: -4,
        right: 0,
        bottom: -11
      }
    },
    xaxis: {
      axisTicks: { show: false },
      axisBorder: { color: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.12)`) },
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
      labels: {
        style: {
          colors: disabledText,
          fontFamily: theme.typography.fontFamily,
          fontSize: theme.typography.body2.fontSize as string
        }
      }
    },
    yaxis: {
      labels: {
        offsetX: -18,
        formatter: val => `$${val}k`,
        style: {
          colors: disabledText,
          fontFamily: theme.typography.fontFamily,
          fontSize: theme.typography.body2.fontSize as string
        }
      }
    },
    responsive: [
      {
        breakpoint: 1450,
        options: {
          plotOptions: {
            bar: { columnWidth: '45%' }
          }
        }
      },
      {
        breakpoint: 600,
        options: {
          dataLabels: {
            style: {
              fontSize: theme.typography.body2.fontSize as string
            }
          },
          plotOptions: {
            bar: { columnWidth: '58%' }
          }
        }
      },
      {
        breakpoint: 500,
        options: {
          plotOptions: {
            bar: { columnWidth: '70%' }
          }
        }
      }
    ]
  }

  return (
    <Card style={{ height: '350px' }}>
      <CardHeader title={title} subheader={subheader} className='pbe-0' />
      <CardContent className='flex flex-col'>
      <AppReactApexCharts
          type='bar'
          height={233}
          options={{ ...options, colors: finalColors }}
          series={series}
        />
      </CardContent>
    </Card>
  )
}

export default AppReactApexSalesCharts
