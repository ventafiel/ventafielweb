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
// import type { SystemMode } from '@core/types'

// Util Imports
import { rgbaToHex } from '@/utils/rgbaToHex'


import { Chip } from '@mui/material'
import { useEffect, useState } from 'react'
import { GetCards } from '@/libs/CRMApi/CardsRequest'

// const serverMode = getServerMode()

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'))

// const series = [{ data: [32, 52, 72, 94, 116, 94, 72] }]


const ChartReviewCRM = () => {
  // const valor = JSON.parse(localStorage.getItem('Values')!)



  // Hook
  const theme = useTheme()
  const { mode } = useColorScheme()

  // Vars
  const _mode = (mode === 'system' ? 'light' : mode) || 'light'

  // Vars
  const successColorWithOpacity = rgbaToHex(`rgb(${theme.palette.success.mainChannel} / 0.16)`)

  const options: ApexOptions = {
    chart: {
      parentHeightOffset: 0,
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        borderRadius: 5,
        distributed: true,
        columnWidth: '55%'
      }
    },
    legend: { show: false },
    tooltip: { enabled: false },
    dataLabels: { enabled: false },
    colors: [
      successColorWithOpacity,
      successColorWithOpacity,
      successColorWithOpacity,
      successColorWithOpacity,
      theme.palette.success.main,
      successColorWithOpacity,
      successColorWithOpacity
    ],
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
        top: -15,
        left: 0,
        right: 0,
        bottom: -5
      }
    },
    xaxis: {
      categories: [],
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
        breakpoint: 1240,
        options: {
          chart: {
            width: 150
          }
        }
      },
      {
        breakpoint: 1200,
        options: {
          plotOptions: { bar: { columnWidth: '65%' } },
          options: {
            chart: {
              width: 200
            }
          }
        }
      },
      {
        breakpoint: 410,
        options: {
          chart: {
            width: 150
          },
          plotOptions: {
            bar: { columnWidth: '60%' }
          }
        }
      }
    ]
  }

  // const [seriesData] = useState<number[]>([2, 4, 6, 8, 10, 8, 6])
  const [commisionByUsers, SetcommisionByUsers] = useState([])
  const [totalDisplay, SetTotalDisplay] = useState(0)
  const [avgComm, SetAvgComm] = useState(0)

  const valor = JSON.parse(localStorage.getItem('Values')!)

  useEffect(() => {

    GetCards({ vendorCode: valor.sellerId, year: 2024 })
      .then((result: any) => {
        const { commisionByUsers
        } = result;

        if (commisionByUsers) {
          // console.info('jefnhienvfierv', commisionByUsers)

          SetcommisionByUsers(commisionByUsers)

          const _totalDisplay = commisionByUsers.reduce((prev: number, current: number) => {
            return prev + current;
          })

          SetTotalDisplay(Number(_totalDisplay.toFixed(2) ?? 0))
          const average = commisionByUsers.length > 0 ? _totalDisplay / commisionByUsers.length : 0;

          SetAvgComm(Number(average.toFixed(2) ?? 0));
        }
      })
      .catch(error => {
        console.info('Error al obtener los prospectos:', error)
      })
  }, [valor.sellerId])

  return (
    <Card style={{ height: '100%' }}>
      <CardContent className='flex justify-between gap-2'>
        <div className='flex flex-col justify-between'>
          <div className='flex flex-col gap-y-2'>
            <Typography variant='h5'>Comisiones por Incremento de Usuario</Typography>
            <Typography>Monthly Report</Typography>
          </div>
          <div className='flex flex-col gap-y-2 items-start'>
            {/* <Typography variant='h3'>$4,673</Typography> */}
            <div style={{ display: 'flex' }}>
              <Typography variant='h4' >
                ${totalDisplay}
              </Typography>
            </div>
            <Chip label={avgComm + '%'} color='success' variant='tonal' />
          </div>
        </div>
        <AppReactApexCharts type='bar' width={170} height={220} series={[{ data: commisionByUsers }]} options={options} />
      </CardContent>
    </Card>
  )
}

export default ChartReviewCRM
