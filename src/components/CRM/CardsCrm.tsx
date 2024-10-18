import { Grid } from '@mui/material'
import React from 'react'

import CardStatsVertical from '../card-statistics/Vertical'
import DistributedBarChartOrder from '../LoyaltyComponents/Clientes/DistributedBarchartOrder'
import LineAreaDailySalesChart2 from '../GiftCard/LineAreaDailySalesChart'

function CardsCrm() {
  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title={'Prospectos'}
            subheader={'Ultima Semana'}
            Porcertanje={'10%'}
            actionSelectedColor={'#B0BEC5'}
            series={[]}
            Total=''
          ></DistributedBarChartOrder>

        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaDailySalesChart2
            title={'Ventas'}
            Subtitulo={'Ultimo Mes'}
            total={Number('')}
            series={[]}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            stats={''}
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            title={'Comisiones Cobradas'}
            subtitle={'Ultima Semana'}
            avatarSkin='light'
            chipColor='error'

          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            title={'Proyeccion Comisiones'}
            subtitle={'Ultima Semana'}
            stats={''}
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={''}
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={4}>
          <CardStatsVertical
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
          />
        </Grid>


      </Grid>
    </div>
  )
}

export default CardsCrm
