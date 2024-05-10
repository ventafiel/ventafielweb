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

interface CardsResultsData {
  semanalCard: {
    transacciones: number
    puntos: number
    total: number
    transaccionesPordia: { [key: string]: { count: number } }
  }
}

const data: Data = {
  total: 10,
  porcentaje: 10
}

const Page = () => {
  const params = { empresaid: 430 }

  const cardsResults = UseFidelizacionRequestApi(GetCardsConsumos, params)

  let transacciones = 0
  let puntos = 0
  let total = 0

  const seriesDataWeekly = [
    {
      data: [] as number[]
    }
  ]

  if (cardsResults && cardsResults.data) {
    if (Array.isArray(cardsResults.data) && cardsResults.data.length > 0) {
      const data = cardsResults.data[0] as CardsResultsData

      if (data.semanalCard) {
        transacciones = data.semanalCard.transacciones
        puntos = data.semanalCard.puntos
        total = data.semanalCard.total

        const objeto: { [key: string]: { count: number } } = data.semanalCard.transaccionesPordia

        for (const key in objeto) {
          if (objeto.hasOwnProperty(key)) {
            seriesDataWeekly[0].data.push(objeto[key].count)
          }
        }
      }
    } else {
      console.log('cardsResults.data is empty')
    }
  }

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartStatus titulo='Consumo Anual' total={data.total} porcentaje={data.porcentaje} />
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
