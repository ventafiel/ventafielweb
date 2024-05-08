'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import { useColorScheme, useTheme } from '@mui/material/styles'

import type { ApexOptions } from 'apexcharts'

import { getcardsdata } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// Third-party Imports

// Types Imports
import type { SystemMode } from '@core/types'

// Util Imports
import { rgbaToHex } from '@/utils/rgbaToHex'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

const RadialBarChart = ({ serverMode }: { serverMode: SystemMode }) => {
  // Hooks
  const theme = useTheme()
  const { mode } = useColorScheme()

  const datarequest = UseFidelizacionRequestApi(getcardsdata)

  const Total = datarequest.data.puntos_Emitidos

  // let porcentajeEmitidos: number = 0

  const porcentajeEmitidos: number = datarequest.data.porcentaje_Emitidos ?? 0

  console.log(porcentajeEmitidos)
  const objeto: { [key: string]: number } = datarequest.data.array_Emitidos

  const seriesData = [
    {
      data: [] as number[]
    }
  ]

  // Recorre `objeto` y agrega sus valores a `seriesData[0].data`
  for (const key in objeto) {
    if (objeto.hasOwnProperty(key)) {
      seriesData[0].data.push(objeto[key])
    }
  }

  // Vars
  const _mode = (mode === 'system' ? serverMode : mode) || serverMode

  const options: ApexOptions = {
    chart: {
      sparkline: { enabled: true },
      parentHeightOffset: 0
    },
    grid: {
      padding: {
        bottom: 5
      }
    },
    stroke: {
      lineCap: 'round',
      curve: 'smooth'
    },
    colors: [theme.palette.warning.main],
    plotOptions: {
      radialBar: {
        endAngle: 90,
        startAngle: -90,
        hollow: { size: '60%' },
        track: { background: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.12)`), strokeWidth: '40%' },
        dataLabels: {
          name: { show: false },
          value: {
            offsetY: 0,
            fontWeight: 500,
            fontSize: '1.5rem',
            color: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.9)`)
          }
        }
      }
    },
    responsive: [
      {
        breakpoint: 1200,
        options: {
          chart: {
            width: 190,
            height: 132
          },
          plotOptions: {
            radialBar: {
              dataLabels: {
                value: {
                  fontSize: '1.5rem'
                }
              }
            }
          }
        }
      },
      {
        breakpoint: 900,
        options: {
          chart: {
            width: 195,
            height: 232
          },
          plotOptions: {
            radialBar: {
              dataLabels: {
                value: {
                  fontSize: '1.5rem'
                }
              }
            }
          }
        }
      }
    ]
  }

  return (
    <Card style={{ height: '250px' }}>
      <CardHeader title='Consumo' subheader='Consumo del mes' className='pbe-0' />
      <CardContent className='flex flex-col gap-3 items-center'>
        <AppReactApexCharts type='radialBar' height={148} options={options} series={[porcentajeEmitidos]} />
        <Typography variant='body2' color='text.disabled' className='sm:mbs-2 lg:mbs-0'>
          ${Total}k
        </Typography>
        <Typography variant='body2' color='text.disabled' className='sm:mbs-2 lg:mbs-0'>
          Consumo del mes
        </Typography>
      </CardContent>
    </Card>
  )
}

export default RadialBarChart
