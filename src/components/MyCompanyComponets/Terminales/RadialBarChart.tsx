'use client'

// cSpell:disable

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

interface DataModel {
  puntos_Emitidos: number
  porcentaje_Emitidos: number
  array_Emitidos: {
    [key: string]: number
  }
  puntos_Pendientes: number
  porcentaje_Pendientes: number
  array_Pendientes: {
    [key: string]: number
  }
  puntos_Consumidos: number
  porcentaje_Consumidos: number
  array_Consumidos: {
    [key: string]: number
  }
}

function isDataModel(value: unknown): value is DataModel {
  if (
    typeof value === 'object' &&
    value !== null &&
    'puntos_Emitidos' in value &&
    'porcentaje_Emitidos' in value &&
    'array_Emitidos' in value &&
    'puntos_Pendientes' in value &&
    'porcentaje_Pendientes' in value &&
    'array_Pendientes' in value &&
    'puntos_Consumidos' in value &&
    'porcentaje_Consumidos' in value &&
    'array_Consumidos' in value
  ) {
    return true
  }

  return false
}

const RadialBarChart = ({ serverMode }: { serverMode: SystemMode }) => {
  const theme = useTheme()
  const { mode } = useColorScheme()
  const datarequest = UseFidelizacionRequestApi(getcardsdata)
  const _mode = (mode === 'system' ? serverMode : mode) || serverMode

  if (isDataModel(datarequest.data)) {
    const Total = datarequest.data.puntos_Emitidos
    const porcentajeEmitidos = datarequest.data.porcentaje_Emitidos

    // const objeto = datarequest.data.array_Emitidos

    // const seriesData = [
    //   {
    //     data: Object.values(objeto)
    //   }
    // ]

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
  } else {
    console.error('Los datos recibidos no son del tipo esperado.')

    return null
  }
}

export default RadialBarChart
