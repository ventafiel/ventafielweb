import CustomAvatar from '@/@core/components/mui/Avatar'
import SalesOverviewv2 from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import LineAreaDailySalesChartv2 from '@/components/Tickets/LineAreaDailySalesChartv2'
import { Card, CardContent, Grid, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useTheme } from '@mui/material/styles'

const ConsumoGPSCards = () => {
    const theme = useTheme()
    const [series, setSeries] = useState<{ data: number[] }[]>()

    function formatNumber(num: number): string {

        if (num >= 1000000) {
            return `${(num / 1000000).toFixed(0)}M`

        } else if (num >= 1000) {
            return `${(num / 1000).toFixed(0)}K`

        } else if (num >= 1000000) {
            return `${(num / 1000000).toFixed(0)}B`
        } else {
            return String(num)
        }
    }

    function getPercentage(firstNumber: number, secondNumber: number): { firstNumber: number, secondNumber: number, higher: number } {
        const div = firstNumber + secondNumber;

        firstNumber = ((firstNumber) / div) * 100
        firstNumber = Math.round(firstNumber * 10) / 10

        secondNumber = ((secondNumber) / div) * 100
        secondNumber = Math.round(secondNumber * 10) / 10

        const higher = (firstNumber >= secondNumber) ? firstNumber : secondNumber

        return { firstNumber, secondNumber, higher }
    }

    useEffect(() => {
        const series: { data: number[] }[] = [{ data: [0] }]

        setSeries(series)
    }, [])

    return (
        <>
            <Grid container spacing={4} sx={{ mb: 6 }}>
                {/* Total Card */}
                <Grid item xs={2} >
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <CustomAvatar skin='light' color='error' variant='rounded' size={42}>
                                        <i className='tabler-shopping-cart text-[26px]' />
                                    </CustomAvatar>
                                </Grid>
                                <Grid item xs={12}>
                                    <Typography variant='h5'>36.5%</Typography>
                                    <Typography variant='body2' color='text.secondary'>Total</Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                        <div style={{ height: '80px' }}>
                            {/* Red Line Chart */}
                            <svg width="100%" height="100%" viewBox="0 0 300 80" preserveAspectRatio="none">
                                <path d="M0,40 C30,10 60,60 90,40 C120,20 150,70 180,30 C210,50 240,20 270,40 C285,50 300,30 300,30"
                                    fill="none" stroke="#f44336" strokeWidth="2" />
                            </svg>
                        </div>
                    </Card>
                </Grid>

                {/*Balance Card */}
                <Grid item xs={4} sm={4} md={4}>
                    <SalesOverviewv2
                        Total={formatNumber(10)}
                        title={'Total Dispo'}
                        title1v={'Disponible Prepago'}
                        title2v={'Disponible Credito'}

                        //letras pequenas
                        SubStotal={formatNumber(50)}
                        SubVtotal={formatNumber(40)}

                        //Porcentajes
                        porcertaje=''
                        SubSporcertaje={`${getPercentage(Number(50), Number(80)).firstNumber}%`}
                        SubVporcertaje={`${getPercentage(Number(70), Number(10)).firstNumber}%`}
                        valor={getPercentage(Number(12), Number(40)).higher}
                    />
                </Grid>

                <Grid item xs={4} sm={4} md={3}>
                    <LineAreaDailySalesChartv2
                        series={series!}
                        avatarIcon='tabler-users'
                        title={'Impuestos'}
                        avatarColor={theme.palette.Slider.primaryTrack}
                        Porcertanje={formatNumber(90)}
                        coloricon='primary'
                    ></LineAreaDailySalesChartv2>
                </Grid>
                <Grid item xs={4} sm={4} md={3}>
                    <LineAreaDailySalesChartv2
                        series={series!}
                        avatarIcon='tabler-users'
                        title={'Productos'}
                        avatarColor={theme.palette.Slider.primaryTrack}
                        Porcertanje={formatNumber(90)}
                        coloricon='primary'
                    ></LineAreaDailySalesChartv2>
                </Grid>
            </Grid>

        </>
    )
}

export default ConsumoGPSCards
