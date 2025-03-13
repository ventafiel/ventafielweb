import { getServerMode } from '@/@core/utils/serverHelpers'
import ActiveProjects from '@/components/CRM/Dashboard/ActiveProjects'
import DistributedBarChartOrder from '@/components/CRM/Dashboard/DistributedBarChartOrder'
import EarningReportsWithTabs from '@/components/CRM/Dashboard/EarningReportsWithTabs'
import LastTransaction from '@/components/CRM/Dashboard/LastTransaction'
import LineAreaYearlySalesChart from '@/components/CRM/Dashboard/LineAreaYearlySalesChart'
import ProjectStatus from '@/components/CRM/Dashboard/ProjectStatus'
import RadarSalesChart from '@/components/CRM/Dashboard/RadarSalesChart'
import SalesByCountries from '@/components/CRM/Dashboard/SalesByCountries'
import SupportTracker from '@/components/CRM/Dashboard/SupportTracker'
import SalesOverviewv2 from '@/components/MyCompanyComponets/Terminales/SalesOverviewv2'
import CardStatsVertical from '@/components/card-statistics/Vertical'
import { formatNumber } from '@/utils/formatNumber'
import { getPercentage } from '@/utils/getPercentage'
import { Grid } from '@mui/material'
import React from 'react'

export default function CreditLine() {
  const serverMode = getServerMode()

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title='Cxc'
            subheader='Last week'
            value='124k'
            percentage='+12.6%'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaYearlySalesChart
            title='Clientes'
            subheader='Last Year'
            value='175k'
            percentage='-16.2%'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            title='Tarjetas'
            subtitle='Last Week'
            stats='1.28k'
            avatarColor='error'
            avatarIcon='tabler-credit-card'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText='-12.2%'
            chipColor='error'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatsVertical
            title='Tickets AC'
            subtitle='Last Week'
            stats='24.67k'
            avatarColor='success'
            avatarIcon='tabler-currency-dollar'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText='+24.67%'
            chipColor='success'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} md={8} lg={4}>
          <SalesOverviewv2
            Total={formatNumber(21548541)}
            title={'Total Disponible'}
            title1v={'Disponible Prepago'}
            title2v={'Disponible Credito'}

            //letras pequenas
            SubStotal={String('1002')}
            SubVtotal={String('2000')}

            //Porcentajes
            porcertaje=''
            SubSporcertaje={`${getPercentage(Number(7852), Number(54278)).firstNumber}%`}
            SubVporcertaje={`${getPercentage(Number(54278), Number(7852)).firstNumber}%`}
            valor={getPercentage(Number(54278), Number(7852)).higher}
          />
        </Grid>
        <Grid item xs={12} lg={8}>
          <EarningReportsWithTabs serverMode={serverMode} />
        </Grid>
        <Grid item xs={12} md={6} lg={4}>
          <RadarSalesChart serverMode={serverMode} />
        </Grid>
        <Grid item xs={12} md={6} lg={4}>
          <SalesByCountries />
        </Grid>
        <Grid item xs={12} md={6} lg={4}>
          <ProjectStatus />
        </Grid>
        <Grid item xs={12} md={6} lg={4}>
          <ActiveProjects />
        </Grid>
        <Grid item xs={12} md={6}>
          <LastTransaction serverMode={serverMode} />
        </Grid>
        <Grid item xs={12} md={6} >
          <SupportTracker serverMode={serverMode} />
        </Grid>
      </Grid>
    </>
  )
}

