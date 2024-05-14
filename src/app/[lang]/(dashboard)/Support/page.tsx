'use client'

import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'
import { valor } from '@/views/Login'
import { GetRequest } from '@/libs/ContactosApi/ContactosRequestApi'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineAreaDailySalesChart from '@/components/support/LineAreaDailySalesChart'
import TableSupport from '@/components/support/TableSupport'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'

const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

const Page = () => {
  const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode)
  const theme = useTheme()
  console.log(RequestData.data)

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2.5}>
          <LineAreaDailySalesChart />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            series={seriesData}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Solicitudes Cerradas'
            subtitle='Ultima Semana'
            stats='24.67k'
            avatarColor='error'
            avatarIcon='tabler-clipboard-text'
            avatarSkin='light'
            avatarSize={44}
            avatarIconSize={28}
            chipText='+24.67%'
            chipColor='error'
            chipVariant='tonal'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title='1'
            subheader='Total'
            Total='Terminales inactivas totales'
            Porcertanje='78'
            chartColor={[theme.palette.warning.main]}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title='1'
            subheader='Total'
            Total='Terminales inactivas totales'
            Porcertanje='78'
            chartColor={[theme.palette.error.main]}
          />
        </Grid>
        <Grid item xs={12}>
          <TableSupport />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
