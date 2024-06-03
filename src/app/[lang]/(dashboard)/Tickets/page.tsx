'use client'

import { useTheme } from '@mui/material/styles'
import { Grid } from '@mui/material'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
import ChartsStatus from '@/components/Tickets/ChartsStatus'
import type { ThemeColor } from '@core/types'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'

export default function Tickets() {
  const theme = useTheme()

  const series = [{ data: [0, 19, 7, 27, 15, 40] }]

  // const value: any = []
  type DataType = {
    title: string
    chipText: string
    progress: number
    subtitle: string
    chipColor?: ThemeColor
    progressColor?: ThemeColor
  }

  const data: DataType[] = [
    {
      progress: 85,
      chipText: '+92k',
      chipColor: 'success',
      title: 'Tickets Activos',
      subtitle: '1.2k new subscriber'
    },
    {
      progress: 65,
      chipText: '+38k',
      chipColor: 'success',
      progressColor: 'error',
      title: 'Tickets Inactivos',
      subtitle: '2.4k new orders'
    }
  ]

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <SalesOverview
            Total={'10'}
            title='Emitidos en el año'
            title1v='Consumidos'
            title2v='Pendientes'
            SubVtotal={'10'}
            SubStotal={'10'}
            porcertaje=''
            SubVporcertaje={'10' + '%'}
            SubSporcertaje={'10' + '%'}
            valor={'10'}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <ChartsStatus data={data} title='Ticket' />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title='Ventas del año'
            subheader=''
            Total='$150'
            Porcertanje='19.05%'
            series={series}
            actionSelectedColor={theme.palette.action.selected}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Total de Clientes'
            subtitle='Last Week'
            stats={String(10)}
            avatarColor='success'
            avatarIcon='tabler-users-group'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText={String(10)}
            chipColor='success'
            chipVariant='tonal'
            height="250px"
            width="220px"/>
        </Grid>

        <Grid item xs={12}></Grid>
      </Grid>
    </div>
  )
}
