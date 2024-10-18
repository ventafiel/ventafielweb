import { Grid } from '@mui/material'
import React from 'react'

import CardStatsVertical from '../card-statistics/Vertical'
import DistributedBarChartOrder from '../LoyaltyComponents/Clientes/DistributedBarchartOrder'
import LineAreaDailySalesChart2 from '../GiftCard/LineAreaDailySalesChart'
import ChartReviewCRM from './ChartReviewCRM'

function CardsCrm() {

  const series = { data: [0, 5, 9, 6, 7, 8, 10] }
  const seriesP = { data: [7, 5, 2, 3, 8, 5, 9] }


  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title={'Prospectos'}
            subheader={'Ultima Semana'}
            Porcertanje={'10%'}
            actionSelectedColor={'#B0BEC5'}
            series={[seriesP]}
            Total=''
          ></DistributedBarChartOrder>

        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaDailySalesChart2
            title={'Ventas'}
            Subtitulo={'Ultimo Mes'}
            total={Number('175')}
            series={[series]}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            stats={'1.28K'}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            title={'Comisiones Cobradas'}
            subtitle={'Ultima Semana'}
            avatarSkin='light'
            chipColor='error'
            chipText={'-12.2%'}
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            title={'Proyeccion Comisiones'}
            subtitle={'Ultima Semana'}
            stats={'24.67K'}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={'24.5%'}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartReviewCRM />
          {/* <CardStatsVertical
            title={''}
            subtitle={''}
            stats={''}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={''}
            chipColor='error'
            chipVariant='tonal'
          /> */}
        </Grid>


      </Grid>
    </div>
  )
}

export default CardsCrm
