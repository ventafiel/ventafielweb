import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'
import BarChartRevenueGrowth from '@/components/Reservaciones/Listas/BarChartRevenueGrowth'
import SalesOverview from '@/components/Reservaciones/Listas/SalesOverview'
import { useTheme } from '@mui/material/styles'
import { getServerMode } from '@core/utils/serverHelpers'
import { Grid } from '@mui/material'

const ReservacionesListCards = () => {
  function GetValuSeriesMonth() {
    const value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]

    // if (CardData.consumosLastYearByMonth) {
    //   CardData.consumosLastYearByMonth.forEach(element => {
    //     value.map(x => {
    //       x.data[MonthMap[element.months]] = element.count
    //     })
    //   })
    // } else {
    //   value = [{ data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }]
    // }

    return value
  }

  const FacturasPerMonths = GetValuSeriesMonth()
  const serverMode = getServerMode()

  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={6} sm={6} md={4} lg={1.75}>
          <LineAreaYearlySalesChart
            title='Reservas'
            subheader='Mes actual'
            Total={175}
            Porcertanje={16.2}
            series={FacturasPerMonths}
            height='248px'
            width='183px'
          />
        </Grid>
        <Grid item xs={8} sm={6} md={4} lg={4}>
          <BarChartRevenueGrowth
            serverMode={serverMode}
            title='Revenue Growth'
            subheader='Weekly Report'
            Total={4673}
            Porcertanje={15.2}
            height='248px'
            width='444px'
          />
        </Grid>
        <Grid item xs={8} sm={6} md={4} lg={2}>
          <SalesOverview
            subheader='Sales Overview'
            Porcentaje={18.2}
            Total={42.5}
            PorcertanjeOrder={62.2}
            TotalOrder={6448}
            PorcertanjeVisits={25.5}
            TotalVisits={12749}
            height='248px'
            width='457px'
          />
        </Grid>
      </Grid>
    </>
  )
}

export default ReservacionesListCards
