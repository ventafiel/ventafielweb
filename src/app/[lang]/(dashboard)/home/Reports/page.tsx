'use client'

import { Grid } from '@mui/material'

import ChartStatus from '@/components/LoyaltyComponents/ChartStatus'
import ChartTransaccion from '@/components/LoyaltyComponents/Reports/ChartTransaccion'
import ChartMonthlyConsumo from '@/components/LoyaltyComponents/Reports/ChartMonthlyConsumo'

// import { getServerMode } from '@core/utils/serverHelpers'
import TableReports from '@/components/LoyaltyComponents/Reports/TableReports'
import { GetCardsConsumos } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

interface Data {
  total: number
  porcentaje: number
}

// interface CardsResultsData {
//   semanalCard: {
//     transacciones: number
//     puntos: number
//     total: number
//     transaccionesPordia: { [key: string]: { count: number } }
//   }
// }

interface CardsResultsData {
  montosFidelizacionAnual: { year: number; monto: number }[]
  montosFidelizacionAnualMeses: { months: number; total: number }[]
  transaccionesPordia: { day_of_week: string; count: number }[]
  semanalCard: {
    puntos: number
    total: number
    transacciones: number
    transaccionesPordia: { [key: string]: { count: number } }
  }
  consumosDelMes: { nombre: string; cantidad: number }[]
  porcentajeConsumidos: number
}

const data: Data = {
  total: 10,
  porcentaje: 10
}

const Page = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const cardsResults = UseFidelizacionRequestApi(GetCardsConsumos, { empresaid: valor.empresaId })

  // let transacciones = 0
  // let puntos = 0
  // let total = 0

  // const seriesDataWeekly = [
  //   {
  //     data: [] as number[]
  //   }
  // ]

  // if (cardsResults && cardsResults.data) {
  //   if (Array.isArray(cardsResults.data) && cardsResults.data.length > 0) {
  //     const data = cardsResults.data[0] as CardsResultsData

  //     if (data.semanalCard) {
  //       transacciones = data.semanalCard.transacciones
  //       puntos = data.semanalCard.puntos
  //       total = data.semanalCard.total

  //       const objeto: { [key: string]: { count: number } } = data.semanalCard.transaccionesPordia

  //       for (const key in objeto) {
  //         if (objeto.hasOwnProperty(key)) {
  //           seriesDataWeekly[0].data.push(objeto[key].count)
  //         }
  //       }
  //     }
  //   } else {
  //     console.log('cardsResults.data is empty')
  //   }
  // }

  let transacciones = 0
  let puntos = 0
  let total = 0
  let datatransaccionesPordia
  let datatransaccionesPormes
  let consumosDelMes
  let montosFidelizacionAnual: { name: number[]; monto: number[] } = { name: [], monto: [] }

  const dayOfWeekMap: { [key: string]: number } = {
    Monday: 0,
    Tuesday: 1,
    Wednesday: 2,
    Thursday: 3,
    Friday: 4,
    Saturday: 5,
    Sunday: 6
  }

  const MonthMap: { [key: string]: number } = {
    January: 0,
    February: 1,
    March: 2,
    April: 3,
    May: 4,
    June: 5,
    July: 6,
    August: 7,
    September: 8,
    October: 9,
    November: 10,
    December: 11
  }

  if (cardsResults && !Array.isArray(cardsResults.data) && typeof cardsResults.data === 'object') {
    const datacards: CardsResultsData = cardsResults.data

    console.log('cardsREsult quiero ver algo', cardsResults.data)

    if (datacards.semanalCard) {
      transacciones = datacards.semanalCard.transacciones
      puntos = datacards.semanalCard.puntos
      total = datacards.semanalCard.total

      if (datacards.transaccionesPordia) {
        datacards.transaccionesPordia.sort((a, b) => {
          return dayOfWeekMap[a.day_of_week] - dayOfWeekMap[b.day_of_week]
        })

        datatransaccionesPordia = [
          {
            data: datacards.transaccionesPordia.map(item => item.count)
          }
        ]

        // console.log(datatransaccionesPordia)
      }

      if (datacards.montosFidelizacionAnualMeses) {
        datacards.montosFidelizacionAnualMeses.sort((a, b) => {
          return MonthMap[a.months] - MonthMap[b.months]
        })

        datatransaccionesPormes = [
          {
            data: datacards.montosFidelizacionAnualMeses.map(item => item.total)
          }
        ]
        console.log(datatransaccionesPormes, 'mes')
      }

      if (datacards.consumosDelMes) {
        consumosDelMes = datacards.consumosDelMes
      }

      if (datacards.montosFidelizacionAnual) {
        datacards.montosFidelizacionAnual.sort((a, b) => a.year - b.year)

        montosFidelizacionAnual = {
          name: datacards.montosFidelizacionAnual.map(item => item.year),
          monto: datacards.montosFidelizacionAnual.map(item => item.monto)
        }
      }
    }
  }

  console.log('Consumos del mes final: ', consumosDelMes)

  const subtitles = [
    montosFidelizacionAnual.name.length > 0 ? String(montosFidelizacionAnual.name[0]) : 'N/A',
    String(montosFidelizacionAnual.name[1])
  ]

  const amount = [
    montosFidelizacionAnual.monto.length > 0 ? String(montosFidelizacionAnual.monto[0]) : 'N/A',
    String(montosFidelizacionAnual.monto[1])
  ]

  if (!datatransaccionesPordia) {
    datatransaccionesPordia = [{ data: [0, 0, 0, 0, 0, 0, 0] }]
  }

  if (!datatransaccionesPormes) {
    datatransaccionesPormes = [{ data: [0, 0, 0, 0, 0, 0, 0] }]
  }

  if (datatransaccionesPormes.length == 1) {
    datatransaccionesPormes = [{ ...datatransaccionesPormes, data: [0, 0, 0] }]
  }

  console.log('Transacciones por dia')

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartStatus
            titulo={TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ConsumoAnual}
            total={Number(amount[1]) + Number(amount[0]) || 0}
            porcentaje={data.porcentaje}
            subtitulo2={subtitles[1]}
            subtitulo1={subtitles[0]}
            amount2={String(amount[1] || 0)}
            amount1={String(amount[0] || 0)}
            series={datatransaccionesPormes}
            height={472}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartMonthlyConsumo consumosDelMes={consumosDelMes} params={useParams()} />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={4}>
          <ChartTransaccion
            series={datatransaccionesPordia}
            transacciones={transacciones}
            puntos={puntos}
            total={total}
            params={useParams()}
          />
        </Grid>
        <Grid item xs={12}>
          <TableReports params={useParams()} />
        </Grid>
      </Grid>
    </div>
  )
}

export default Page
