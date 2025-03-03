'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import { useTheme } from '@mui/material/styles'
import classnames from 'classnames'

import type { ApexOptions } from 'apexcharts'

import CustomAvatar from '@core/components/mui/Avatar'

// Third-party Imports

// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexChart'))

//const series = [{ data: [40, 20, 65, 50] }]

type Props = {
    title: string
    Porcertanje: string
    series: Array<{ data: number[] }>
    avatarColor: any
    avatarIcon: string
    coloricon: string
}

const LineAreaDailySalesChartv3 = ({ title, Porcertanje, series, avatarColor, avatarIcon, coloricon }: Props) => {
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
                            color: avatarColor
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
                color: avatarColor
            }
        },
        xaxis: {
            labels: { show: false },
            axisTicks: { show: false },
            axisBorder: { show: false }
        },
        yaxis: { show: false }
    }

    // const avatarIconSize = 44

    const avatarSkin = 'light'
    const avatarSize = 44
    const avatarIconSize = 28

    // const avatarColors = 'error'
    coloricon ?? 'info'

    return (
        <Card className='pbe' style={{ height: 300 }}>
            <CardHeader title='' className='pbe' />

            <CardContent className='flex flex-col gap items-start '>
                <CustomAvatar
                    variant='rounded'
                    skin={avatarSkin}
                    size={avatarSize}
                    color={(coloricon as 'primary' | 'error' | 'secondary' | 'info' | 'success' | 'warning') ?? 'info'}
                >
                    <i className={classnames(avatarIcon, `text-[${avatarIconSize}px]`)} />
                </CustomAvatar>
                <Typography variant='h4'>{Porcertanje}</Typography>
                <Typography>{title}</Typography>
            </CardContent>
            <AppReactApexCharts type='area' height={88} series={series} options={options} />
        </Card>
    )
}

export default LineAreaDailySalesChartv3
