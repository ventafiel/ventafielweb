'use client'

import { Grid } from '@mui/material'

import ChartStatus from '@/components/LoyaltyComponents/ChartStatus'
import ChartTransaccion from '@/components/LoyaltyComponents/Reports/ChartTransaccion'

// import { getServerMode } from '@core/utils/serverHelpers'
import TableReports from '@/components/LoyaltyComponents/Reports/TableReports'
import { GetCardsConsumos } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

interface Data {
  total: number
  porcentaje: number
}

const data: Data = {
  total: 10,
  porcentaje: 10
}

const Page = () => {
  const parmas = { empresaid: 430 }

  const cardsResults = UseFidelizacionRequestApi(GetCardsConsumos, parmas)

  let transacciones = 0
  let puntos = 0
  const total = 0

  const seriesDataWeekly = [
    {
      data: [] as number[]
    }
  ]

  if (cardsResults && cardsResults.data && cardsResults.data.semanalCard) {
    transacciones = cardsResults.data.semanalCard.transacciones
    puntos = cardsResults.data.semanalCard.puntos
    transacciones = cardsResults.data.semanalCard.total

    const objeto: { [key: string]: number } = cardsResults.data.transaccionesPordia

    for (const key in objeto) {
      if (objeto.hasOwnProperty(key)) {
        seriesDataWeekly[0].data.push(objeto[key].count)
      }
    }
  }

  // const series = [{ data: [32, 98, 61, 41, 88, 47, 71] }]

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartStatus titulo='Consumo Anual' Data={data} />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          {/* <ChartMonthlyConsumo serverMode={serverMode} /> */}
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartTransaccion SerieData={seriesDataWeekly} transacciones={transacciones} puntos={puntos} total={total} />
        </Grid>
        <Grid item xs={12}>
          <TableReports />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
