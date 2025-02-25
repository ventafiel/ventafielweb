import { Grid } from '@mui/material'
import React from 'react'
import { useTheme } from '@mui/material/styles'
import LineAreaDailySalesChartv2 from '@/components/support/LineAreaDailySalesChart'

const EstadoCuenta = () => {
    const theme = useTheme()

    return (
        <Grid container spacing={4}>
            <Grid item xs={4} sm={2} md={3}>
                <LineAreaDailySalesChartv2
                    series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                    avatarIcon='tabler-credit-card'
                    title={'Crédito'}
                    avatarColor={theme.palette.Slider.primaryTrack}
                    Porcertanje={36}
                    coloricon='primary'
                ></LineAreaDailySalesChartv2>
            </Grid>
            <Grid item xs={4} sm={2} md={3}>
                <LineAreaDailySalesChartv2
                    series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                    avatarIcon='tabler-shopping-cart'
                    title={'Débito'}
                    avatarColor={theme.palette.Slider.warningTrack}
                    Porcertanje={36}
                    coloricon='warning'
                ></LineAreaDailySalesChartv2>
            </Grid>
            <Grid item xs={4} sm={2} md={3} >
                <LineAreaDailySalesChartv2
                    series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                    avatarIcon='tabler-credit-card'
                    title={'Balance'}
                    avatarColor={theme.palette.Slider.primaryTrack}
                    Porcertanje={36}
                    coloricon='primary'
                ></LineAreaDailySalesChartv2>
            </Grid>
            <Grid item xs={4} sm={2} md={3}>
                <LineAreaDailySalesChartv2
                    series={[{ data: [1, 10, 1, 10, 1, 10] }]}
                    avatarIcon='tabler-shopping-cart'
                    title={'Transacciones'}
                    avatarColor={theme.palette.Slider.warningTrack}
                    Porcertanje={36}
                    coloricon='warning'
                ></LineAreaDailySalesChartv2>
            </Grid>
        </Grid>
    )
}

export default EstadoCuenta
