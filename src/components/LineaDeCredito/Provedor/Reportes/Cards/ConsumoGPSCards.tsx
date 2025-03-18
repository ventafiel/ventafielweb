
import SalesOverviewv2 from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import LineAreaDailySalesChartv2 from '@/components/Tickets/LineAreaDailySalesChartv2'
import { formatNumber } from '@/utils/formatNumber'
import { getPercentage } from '@/utils/getPercentage'
import { Grid } from '@mui/material'
import { useTheme } from '@mui/material/styles'

interface props {
    dataC: {
        total: number[],
        totalDispo:
        {
            balance: number,
            total_credito: number,
            total_prepago: number
        }
        ,
        productos: number,
        impuesto: number[],
    }
}

const ConsumoGPSCards = ({ dataC }: props) => {
    const theme = useTheme()

    return (
        <>
            <Grid container spacing={4} sx={{ mb: 6 }}>
                {/* Total Card */}
                <Grid item xs={4} sm={4} md={2}>
                    <LineAreaDailySalesChartv2
                        series={[{ data: dataC.total }]}
                        avatarIcon='tabler-shopping-cart'
                        title={'Total'}
                        avatarColor={theme.palette.Slider.errorTrack}
                        Porcertanje={formatNumber(dataC.total.reduce((acc, item) => acc + item, 0))}
                        coloricon='error'
                    ></LineAreaDailySalesChartv2>
                </Grid>

                {/*Balance Card */}
                <Grid item xs={4} sm={4} md={4}>
                    <SalesOverviewv2
                        Total={formatNumber(dataC.totalDispo.balance)}
                        title={'Total Disponible'}
                        title1v={'Disponible Prepago'}
                        title2v={'Disponible Credito'}

                        //letras pequenas
                        SubStotal={String(dataC.totalDispo.total_credito)}
                        SubVtotal={String(dataC.totalDispo.total_prepago)}

                        //Porcentajes
                        porcertaje=''
                        SubSporcertaje={`${getPercentage(Number(dataC.totalDispo.total_prepago), Number(dataC.totalDispo.total_credito)).firstNumber}%`}
                        SubVporcertaje={`${getPercentage(Number(dataC.totalDispo.total_credito), Number(dataC.totalDispo.total_prepago)).firstNumber}%`}
                        valor={getPercentage(Number(dataC.totalDispo.total_credito), Number(dataC.totalDispo.total_prepago)).higher}
                    />
                </Grid>

                <Grid item xs={4} sm={4} md={3}>
                    <LineAreaDailySalesChartv2
                        series={[{ data: dataC.impuesto }]}
                        avatarIcon='tabler-users'
                        title={'Impuestos'}
                        avatarColor={theme.palette.Slider.errorTrack}
                        Porcertanje={formatNumber(dataC.impuesto.reduce((acc, item) => acc + item))}
                        coloricon='error'
                    ></LineAreaDailySalesChartv2>
                </Grid>
                <Grid item xs={4} sm={4} md={3}>
                    <LineAreaDailySalesChartv2
                        series={[{ data: [...Array(Number(dataC.productos))].map((_, i) => i + 1) }]}
                        avatarIcon='tabler-users'
                        title={'Productos'}
                        avatarColor={theme.palette.Slider.successTrack}
                        Porcertanje={formatNumber(dataC.productos)}
                        coloricon='success'
                    ></LineAreaDailySalesChartv2>
                </Grid>
            </Grid>

        </>
    )
}

export default ConsumoGPSCards
