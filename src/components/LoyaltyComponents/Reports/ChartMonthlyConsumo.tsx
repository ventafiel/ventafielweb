'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import { useColorScheme, useTheme } from '@mui/material/styles'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'

import { TraduccionPages } from '@/utils/TraduccionPages'

// Type Imports
// import type { SystemMode } from '@core/types'

// Util Imports
import { rgbaToHex } from '@/utils/rgbaToHex'

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

// Vars
const donutColors = {
  series1: '#68bc3a',
  series2: '#89ee92',
  series3: '#9bec98',
  series4: '#baecbf',
  series5: '#b8edb8'
}

// type ConsumosDelMes = {
//   nombre: string
//   cantidad: number
// }[]

type Props = {
  params: any
  consumosDelMes: any
}

const ApexDonutChart = ({ params, consumosDelMes }: Props) => {
  // Hooks
  const theme = useTheme()
  const { mode } = useColorScheme()

  const labels = consumosDelMes?.consumosList.map(({ nombre }: any) => nombre)

  // Vars
  const _mode = (mode === 'system' ? 'light' : mode) || 'light'
  const textSecondary = rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.7)`)

  const options: ApexOptions = {
    stroke: { width: 0 },
    labels: labels ?? ['NA', 'NA', 'NA', 'NA'],
    colors: [donutColors.series1, donutColors.series5, donutColors.series3, donutColors.series2],
    dataLabels: {
      enabled: true,
      formatter: (val: string) => `${parseInt(val, 10)}%`
    },
    legend: {
      fontSize: '13px',
      position: 'bottom',
      markers: {
        offsetX: theme.direction === 'rtl' ? 7 : -4
      },
      labels: { colors: textSecondary },
      itemMargin: {
        horizontal: 9
      }
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            name: {
              fontSize: '1.2rem'
            },
            value: {
              fontSize: '1.2rem',
              color: textSecondary,
              formatter: (val: string) => `${parseInt(val, 10)}`
            },
            total: {
              show: true,
              fontSize: '1.2rem',
              label: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Ganancias,
              formatter: () => `${consumosDelMes?.totalConsumo | 0}%`,
              color: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.9)`)
            }
          }
        }
      }
    },
    responsive: [
      {
        breakpoint: 992,
        options: {
          chart: {
            height: 380
          },
          legend: {
            position: 'bottom'
          }
        }
      },
      {
        breakpoint: 576,
        options: {
          chart: {
            height: 320
          },
          plotOptions: {
            pie: {
              donut: {
                labels: {
                  show: true,
                  name: {
                    fontSize: '1rem'
                  },
                  value: {
                    fontSize: '1rem'
                  },
                  total: {
                    fontSize: '1rem'
                  }
                }
              }
            }
          }
        }
      }
    ]
  }

  const consumos = consumosDelMes?.consumosList.map(({ cantidad }: any) => cantidad)

  return (
    <Card>
      <CardHeader
        title={TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.PorcentajeConsumoMes}
        subheader=''
      />
      <CardContent>
        <AppReactApexCharts
          type='donut'
          width='100%'
          height={400}
          options={options}
          series={consumos ?? [0, 0, 0, 0]}
        />
      </CardContent>
    </Card>
  )
}

export default ApexDonutChart
