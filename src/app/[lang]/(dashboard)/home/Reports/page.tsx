'use client'

import { Grid } from '@mui/material'

import ChartStatus from '@/components/LoyaltyComponents/ChartStatus'
import ChartMonthlyConsumo from '@/components/LoyaltyComponents/Reports/ChartMonthlyConsumo'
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
  const reportData = [
    {
      Id: '1',
      Fecha: '2024-04-25',
      tarjetaid: 123456,
      puntos: 500,
      valor: '$100',
      boletos: 'B123',
      identificacion: 'ID001',
      nombre: 'Juan Pérez',
      detalle: 'Compra de producto A',
      cantidad: 10,
      pais: 'México',
      estado: 'Jalisco',
      ciudad: 'Guadalajara',
      tipo: 'Venta',
      company: 'Compañía A',
      tipocliente: 'Cliente Regular'
    },
    {
      Id: '2',
      Fecha: '2024-05-10',
      tarjetaid: 789012,
      puntos: 750,
      valor: '$150',
      boletos: 'B124',
      identificacion: 'ID002',
      nombre: 'María Gómez',
      detalle: 'Compra de producto B',
      cantidad: 5,
      pais: 'España',
      estado: 'Madrid',
      ciudad: 'Madrid',
      tipo: 'Venta',
      company: 'Compañía B',
      tipocliente: 'Cliente VIP'
    },
    {
      Id: '3',
      Fecha: '2024-06-15',
      tarjetaid: 345678,
      puntos: 300,
      valor: '$60',
      boletos: 'B125',
      identificacion: 'ID003',
      nombre: 'Pedro López',
      detalle: 'Compra de producto C',
      cantidad: 15,
      pais: 'Argentina',
      estado: 'Buenos Aires',
      ciudad: 'Buenos Aires',
      tipo: 'Venta',
      company: 'Compañía C',
      tipocliente: 'Cliente Regular'
    },
    {
      Id: '4',
      Fecha: '2024-07-20',
      tarjetaid: 901234,
      puntos: 450,
      valor: '$90',
      boletos: 'B126',
      identificacion: 'ID004',
      nombre: 'Ana Rodríguez',
      detalle: 'Compra de producto D',
      cantidad: 8,
      pais: 'Chile',
      estado: 'Santiago',
      ciudad: 'Santiago',
      tipo: 'Venta',
      company: 'Compañía D',
      tipocliente: 'Cliente Regular'
    },
    {
      Id: '5',
      Fecha: '2024-08-25',
      tarjetaid: 567890,
      puntos: 600,
      valor: '$120',
      boletos: 'B127',
      identificacion: 'ID005',
      nombre: 'Carlos Sánchez',
      detalle: 'Compra de producto E',
      cantidad: 12,
      pais: 'Colombia',
      estado: 'Bogotá',
      ciudad: 'Bogotá',
      tipo: 'Venta',
      company: 'Compañía E',
      tipocliente: 'Cliente VIP'
    }
  ]

  // const serverMode = getServerMode()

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
