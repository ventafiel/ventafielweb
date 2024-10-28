'use client'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'

import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import TableClientes from '@/components/Suscripciones/TableClientes'

export default function Suscripciones() {

  const series = [
    {
      data: [10, 7, 5, 3, 6, 8, 9]
    }]

  const Theme = useTheme()

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2.25}>
          <LineAreaDailySalesChart
            series={series}
            avatarIcon='tabler-shopping-cart'
            title={'Total'}
            avatarColor={Theme.palette.error.main}
            Porcertanje={0}
            noProcentaje={true}
            coloricon='error'
            height={300}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <DistributedBarChartOrder
            title={'Cantidad de Clientes'}
            subheader={'Ultima Semana'}
            Porcertanje={'12.6%'}
            actionSelectedColor={'#B0BEC5'}
            series={series}
            Total='124K'
          ></DistributedBarChartOrder>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <CardStatsVertical
            title={'Subs Inactivas'}
            subtitle={'Last Week'}
            stats={'1234'}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={'12.2%'}
            chipColor='error'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <SalesOverview
            Total={'$42.5k'}
            title={'Monto total del mes'}
            title1v={'Activas'}
            title2v={'Inactivas'}
            SubVtotal={'6,440'}
            SubStotal={'12,749'}
            porcertaje=''
            SubVporcertaje={'62.2%'}
            SubSporcertaje={'25.5%'}
            valor={'62.2'}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2.25}>
          <RadialBarChart
            title={`82.5K`}
            subheader={'Indice de Renovacion'}
            Total={'$21K Expenses more last month'}
            Porcertanje={'78'}
            chartColor={[Theme.palette.warning.main]}
          />
        </Grid>
        <Grid item xs={12}>
          <TableClientes />
        </Grid>
      </Grid>
    </div>
  )
}
