/* eslint-disable */
'use client'
import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'

import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import SalesOverview from '@/components/MyCompanyComponets/Terminales/ChartVS'
//import { getcardsdata } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
//import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import CardStatVertical from '@/components/card-statistics/Vertical'
import TableTerminals from '@/components/MyCompanyComponets/Terminales/TableTerminals'

export default function Terminales() {
  //const datarequest = UseFidelizacionRequestApi(getcardsdata)
  const theme = useTheme()

  console.log()

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Servicios Activos'
            subtitle='Ultima Semana'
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
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <SalesOverview
            Total='10'
            SubVtotal='15'
            SubStotal='20'
            porcertaje='01'
            SubVporcertaje='0.5'
            SubSporcertaje='10'
            valor='50'
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title='11'
            subheader='Total'
            Total='Terminales inactivas totales'
            Porcertanje='75'
            chartColor={[theme.palette.info.main]}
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
          <TableTerminals />
        </Grid>
      </Grid>
    </div>
  )
}
