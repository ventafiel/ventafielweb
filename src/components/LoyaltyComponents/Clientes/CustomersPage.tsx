'use client'
import Grid from '@mui/material/Grid'

import { useTheme } from '@mui/material/styles'

import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import DistributedBarChartOrder from '@/components/LoyaltyComponents/Clientes/DistributedBarchartOrder'
import CardStatVertical from '@/components/card-statistics/Vertical'
import LineChartProfit from '@/components/LoyaltyComponents/Clientes/LineChartProfit'
import RadialBarChart from '@/components/LoyaltyComponents/Clientes/RadialBarChart'
import ClientesListTable from '@/components/LoyaltyComponents/Clientes/TableClientes'

import { getAllCustomers } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { useParams } from 'next/navigation'

// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
// import { getAllCustomers } from '@/libs/FidelizacionApi/FidelizacionRequestApi'

// import CustomersRequest from '@/data/ApiResquest/CustomersRequest'

// import baseApiPath from '@'

// import NavbarContent from '@/components/LoyaltyComponents/Clientes/NavbarContent'
// import LayoutHeader from '@layouts/components/horizontal/Header'
// import Navbar from '@layouts/components/horizontal/Navbar'

const seriesData = [{ data: [2924.0, 4904.0, 1636.0, 1797.0, 1407.0, 3418.0, 2158.0] }]

const CustomerPage = () => {
  const datacustomers = UseFidelizacionRequestApi(getAllCustomers)

  const theme = useTheme()

  console.log(datacustomers.data)

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineAreaYearlySalesChart
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total={100}
            Porcertanje={19}
            series={seriesData}
            height='250px'
            width='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <DistributedBarChartOrder
            actionSelectedColor={theme.palette.warning.main}
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total='$150'
            Porcertanje='19.05%'
            series={seriesData}
            height='250px'
            width='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <CardStatVertical
            title='Cantidad de Clientes'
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
            height='250px'
            width='220px'
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <LineChartProfit
            title='Puntos Emitidos'
            subheader='Ultimo Mes'
            Total={150}
            Porcertanje={19}
            seriesData={seriesData}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <RadialBarChart
            title=''
            subheader=''
            Total=''
            Porcertanje=''
            chartColor={[theme.palette.error.main]}
            height='250px'
            width='220px'
          />
        </Grid>
        <Grid item xs={12}>
          <ClientesListTable params={useParams()} />
        </Grid>
      </Grid>
    </div>
  )
}

export default CustomerPage
