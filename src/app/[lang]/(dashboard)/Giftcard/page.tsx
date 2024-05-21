'use client'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
import TableCustomers from '@/components/GiftCard/TableCustomers'

export default function Giftcard() {
  const theme = useTheme()

  const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  const value: any = []

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineChartProfit title='Clientes' subheader='A la fecha' Total={100} Porcertanje={110} seriesData={series} />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={'10'}
            title='Estado de Clinetes'
            title1v='Activos'
            title2v='Inactivos'
            SubVtotal={'10'}
            SubStotal={'10'}
            porcertaje=''
            SubVporcertaje={'10' + '%'}
            SubSporcertaje={'10' + '%'}
            valor={'10'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={series!}
            avatarIcon='tabler-users'
            title='Compras del año'
            avatarColor={theme.palette.Slider.primaryTrack}
            Porcertanje={80}
            coloricon='primary'
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            avatarIcon='tabler-user-plus'
            series={series!}
            title='Consumos del año'
            avatarColor={theme.palette.error.main}
            Porcertanje={80}
            coloricon='error'
          ></LineAreaDailySalesChart>
        </Grid>

        <Grid item xs={12}>
          <TableCustomers CustomersData={value} />
        </Grid>
      </Grid>
    </div>
  )
}
