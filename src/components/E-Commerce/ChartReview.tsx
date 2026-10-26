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
import { useEffect, useState } from 'react'
import {
  CountReviewsByWeek,
  CountReviewsByDay,
  CountReviewsByStarsFromCurrentWeek
} from '@/libs/ShoppingApi/OrdenesRequest'

// const serverMode = getServerMode()

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'))

// const series = [{ data: [32, 52, 72, 94, 116, 94, 72] }]
interface ReviewByDay {
  DayOfWeek: number
  ReviewCount: number
}
interface StarCount {
  review: number
  review_count: number
}

// Normaliza el total semanal aunque el API devuelva un escalar o un objeto.
const getCount = (result: any): number => {
  const value = Array.isArray(result) ? result[0] : result

  if (typeof value === 'number') return value

  return Number(value?.count ?? value?.Count ?? value?.total ?? value?.Total ?? value?.review_count ?? value?.ReviewCount ?? 0)
}

const ChartReview = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [totalOpinionesSemanal, setTotalOpinionesSemanal] = useState<number>(0)
  const [seriesData, setSeriesData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0])
  const [positiveReviewPercentage, setPositiveReviewPercentage] = useState<number>(0)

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
      categories: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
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

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    CountReviewsByWeek(params)
      .then(result => {
        setTotalOpinionesSemanal(getCount(result))
      })
      .catch(error => {
        console.error('Error fetching weekly reviews:', error)
      })

    // Fetch reviews by day
    CountReviewsByDay(params)
      .then((result: ReviewByDay[]) => {
        const dailyReviews = [0, 0, 0, 0, 0, 0, 0]

        // Admite nombres de propiedades PascalCase y camelCase en la serie semanal.
        result.forEach(item => {
          const dayOfWeek = Number(item.DayOfWeek ?? (item as any).dayOfWeek)
          const reviewCount = Number(item.ReviewCount ?? (item as any).reviewCount ?? (item as any).review_count ?? 0)

          if (dayOfWeek >= 1 && dayOfWeek <= 7) {
            dailyReviews[dayOfWeek - 1] = reviewCount
          }
        })

        setSeriesData(dailyReviews)
      })
      .catch(error => {
        console.error('Error fetching daily reviews:', error)
      })
    CountReviewsByStarsFromCurrentWeek(params)
      .then((result: StarCount[]) => {
        const starCounts = result.reduce(
          (acc: { [key: number]: number }, item: StarCount) => {
            const stars = Number(item.review ?? (item as any).Review)
            const count = Number(item.review_count ?? (item as any).ReviewCount ?? 0)

            if (stars >= 1 && stars <= 5) acc[stars] = count

            return acc
          },
          { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        )

        const totalReviews = Object.values(starCounts).reduce((a, b) => a + b, 0)

        const positiveReviews = Object.keys(starCounts).reduce(
          (sum, star) => (parseInt(star) >= 3 ? sum + starCounts[parseInt(star)] : sum),
          0
        )

        const percentage = totalReviews ? ((positiveReviews / totalReviews) * 100).toFixed(1) : '0'

        setPositiveReviewPercentage(parseFloat(percentage))
      })
      .catch(error => console.error('Error fetching reviews by stars:', error))
  }, [valor.empresaId])

  return (
    <Card style={{ height: '100%' }}>
      <CardContent className='flex justify-between gap-2'>
        <div className='flex flex-col justify-between'>
          <div className='flex flex-col gap-y-2'>
            <Typography variant='h5'>Revision Estadísticas</Typography>
            <Typography>{totalOpinionesSemanal} Nuevas Revisiones</Typography>
          </div>
          <div className='flex flex-col gap-y-2 items-start'>
            {/* <Typography variant='h3'>$4,673</Typography> */}
            <div style={{ display: 'flex' }}>
              <Typography style={{ color: 'green' }} color='success'>
                {positiveReviewPercentage.toFixed(2)}%
              </Typography>
              <Typography>&nbsp;&nbsp;Revisiones Positivas</Typography>
            </div>
            <Typography>Revision Semanal</Typography>
          </div>
        </div>
        <AppReactApexCharts type='bar' width={170} height={220} series={[{ data: seriesData }]} options={options} />
      </CardContent>
    </Card>
  )
}

export default ChartReview
