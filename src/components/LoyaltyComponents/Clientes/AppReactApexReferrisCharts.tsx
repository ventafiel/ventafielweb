'use client'
import { rgbaToHex } from '@/utils/rgbaToHex'
import dynamic from 'next/dynamic'

import type { ApexOptions } from 'apexcharts'
import type { SystemMode } from '@core/types'
import { useColorScheme, useTheme } from '@mui/material/styles'
import { Card, CardContent, Typography } from '@mui/material'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

type Props = {
    title: string
    subheader: string
    series: number[]
    serverMode: SystemMode,
    monto: number,
    percent: string,
    height: string,
    width: string
  }

export const AppReactApexReferrissCharts = ({ serverMode, title, subheader, series, monto, percent,height, width }: Props) => {


    const { mode } = useColorScheme()
    const theme = useTheme()
    const _mode = (mode === 'system' ? serverMode : mode) || serverMode
    const textSecondary = rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.7)`)
    const successColor = theme.palette.success.main

    const options: ApexOptions = {
        colors: [
          theme.palette.success.main,
          rgbaToHex(`rgb(${theme.palette.success.mainChannel} / 0.7)`),
          rgbaToHex(`rgb(${theme.palette.success.mainChannel} / 0.5)`),
          rgbaToHex(`rgb(${theme.palette.success.mainChannel} / 0.16)`)
        ],
        stroke: { width: 0 },
        legend: { show: false },
        tooltip: { enabled: true, theme: 'false' },
        dataLabels: { enabled: false },
        labels: ['Electronic', 'Sports', 'Decor', 'Fashion'],
        states: {
          hover: {
            filter: { type: 'none' }
          },
          active: {
            filter: { type: 'none' }
          }
        },
        grid: {
          padding: {
            top: -22,
            bottom: -18
          }
        },
        plotOptions: {
          pie: {
            customScale: 0.8,
            expandOnClick: false,
            donut: {
              size: '73%',
              labels: {
                show: true,
                name: {
                  offsetY: 25,
                  color: textSecondary,
                  fontFamily: theme.typography.fontFamily
                },
                value: {
                  offsetY: -15,
                  fontWeight: 500,
                  formatter: val => `${val}`,
                  color: rgbaToHex(`rgb(${theme.mainColorChannels[_mode]} / 0.9)`),
                  fontFamily: theme.typography.fontFamily,
                  fontSize: theme.typography.h3.fontSize as string
                },
                total: {
                  show: true,
                  showAlways: true,
                  label: 'Total',
                  color: successColor,
                  fontFamily: theme.typography.fontFamily,
                  fontSize: theme.typography.body1.fontSize as string
                }
              }
            }
          }
        },
        responsive: [
          {
            breakpoint: theme.breakpoints.values.xl,
            options: {
              chart: { width: 200, height: 237 }
            }
          },
          {
            breakpoint: theme.breakpoints.values.md,
            options: {
              chart: { width: 150, height: 199 }
            }
          }
        ]
      }

      return (
        <Card className='overflow-visible' style={{width:width, height:height  }}>
          <CardContent className='flex justify-between gap-4'>
            <div className='flex flex-col justify-between' style={{marginTop: '55px'}}>
              <div className='flex flex-col'>
                <Typography variant='h5'>{title}</Typography>
                <Typography>{subheader}</Typography>
              </div>
              <div className='flex flex-col items-start'>
                <Typography variant='h3'>{monto}</Typography>
                <div className='flex items-center gap-1'>
                  <i className='tabler-chevron-up text-success text-xl'></i>
                  <Typography color='success.main' component='span'>
                    {percent}
                  </Typography>
                </div>
              </div>
            </div>
            <div style={{marginTop: '55px'}}>
            <AppReactApexCharts type='donut' width={150} height={177} series={series} options={options}  />
            </div>

          </CardContent>
        </Card>
      )
}
