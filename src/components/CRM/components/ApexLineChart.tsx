'use client'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import type { ApexOptions } from 'apexcharts'



// Styled Component Imports
const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'))

const ApexLineChart = ({ series }: { series: Array<{ data: number[] }> }) => {

    const options: ApexOptions = {
        chart: {
            parentHeightOffset: 0,
            zoom: { enabled: false },
            toolbar: { show: false }
        },
        colors: ['#ff9f43'],
        stroke: { curve: 'straight' },
        dataLabels: { enabled: false },
        markers: {
            strokeWidth: 7,
            strokeOpacity: 1,
            colors: ['#ff9f43'],
            strokeColors: ['#fff']
        },
        grid: {
            padding: { top: -10 },
            borderColor: 'primary',
            xaxis: {
                lines: { show: true }
            }
        },
        tooltip: {
            custom(data: any) {
                return `<div class='bar-chart'>
          <span>${data.series[data.seriesIndex][data.dataPointIndex]}%</span>
        </div>`
            }
        },
        yaxis: {
            labels: {
                style: { colors: 'warning', fontSize: '13px' }
            }
        },
        xaxis: {
            axisBorder: { show: false },
            axisTicks: { color: 'secondary' },
            crosshairs: {
                stroke: { color: 'primary' }
            },
            labels: {
                style: { colors: 'warning', fontSize: '13px' }
            },
            categories: [
                1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31
            ]
        }
    }

    return (
        <Card>
            <CardHeader
                title='Balance'
                subheader=''
                sx={{
                    flexDirection: ['column', 'row'],
                    alignItems: ['flex-start', 'center'],
                    '& .MuiCardHeader-action': { mb: 0 },
                    '& .MuiCardHeader-content': { mb: [2, 0] }
                }}
            />
            <CardContent>
                <AppReactApexCharts type='line' width='100%' height={400} options={options} series={series} />
            </CardContent>
        </Card>
    )
}

export default ApexLineChart
