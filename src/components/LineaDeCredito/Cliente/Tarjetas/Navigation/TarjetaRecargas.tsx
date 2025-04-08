'use client'

import React, { useState, useEffect } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'

//import { StatisticsCard, BalanceCard } from './Cards'
import type { TarjetaRecargaData } from '@/components/LineaDeCredito/Cliente/Tarjetas/TarjetasRecargasTable'
import TarjetasRecargasTable from '@/components/LineaDeCredito/Cliente/Tarjetas/TarjetasRecargasTable'

import { useAtom } from 'jotai'
import { misTarjetasNavigation } from '../atom'
import { GetObtenerRecargasTarjeta } from '@/libs/CreditcLine/Cliente/Recarga'



const TarjetaRecargas = () => {
  const getCurrentDate = () => new Date().toISOString().split('T')[0]
  
  const [data, setData] = useState<TarjetaRecargaData[]>([])
  const [fechaDesde, setFechaDesde] = useState<string>(getCurrentDate())
  const [fechaHasta, setFechaHasta] = useState<string>(getCurrentDate())
  const [misTarjetas] = useAtom(misTarjetasNavigation)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [, setMisTarjetas] = useAtom(misTarjetasNavigation)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState<string | null>(null)

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')



  const [params, setParams] = useState({
    rows: 10,
    page: 0,
    total: '0'
  })

  useEffect(() => {
    const fetchRecargas = async () => {
      if (!misTarjetas?.tarjetaid || !valor.clienteId) {
        setError('Falta información de tarjeta o cliente')
        setData([])

        return
      }

      setError(null)

      try {
        const fetchParams = {
          clienteID: valor.clienteId,
          tarjetaID: String(misTarjetas.tarjetaid), 
          fechaInicio: fechaDesde || '2024-01-01',
          fechaFin: fechaHasta
        }

        const response = await GetObtenerRecargasTarjeta(fetchParams)

        if (!Array.isArray(response)) {
          throw new Error('La respuesta de la API no es un array')
        }

        const formattedData: TarjetaRecargaData[] = response.map((item: any, index: number) => ({
          id: index + 1,
          fecha: item.fecha || '',
          tarjetahabiente: item.nombre_tarjeta || 'N/A',
          tarjetaID: item.tarjetaid || '',
          monto: Number(item.monto) || 0,
          concepto: item.concepto || '',
          uniqueId: `recarga-${index}-${Date.now()}`
        }))

        setData(formattedData)
        setParams(prev => ({
          ...prev,
          total: formattedData.length.toString()
        }))
      } catch (error) {
        console.error("Error al obtener recargas:", error)
        setError('Error al cargar los datos de recargas')
        setData([])
        setParams(prev => ({ ...prev, total: '0' }))
      }
    }

    fetchRecargas()
  }, [misTarjetas, fechaDesde, fechaHasta, valor.clienteId])

  // Calcular totales para las tarjetas de estadísticas
  //const totalMonto = data.reduce((acc, item) => acc + item.monto, 0)
  // const promedioMonto = data.length > 0 ? totalMonto / data.length : 0

  return (
    <div>
      {/* Tarjetas superiores */}
      {/*<Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={4}>
          <StatisticsCard 
            title="Total Recargas"
            value={`$${totalMonto.toFixed(2)}`}
            icon="credit-card"
            iconColor="primary"
            chartColor="#3f51b5"
            chartData={data.map(d => d.monto)}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <BalanceCard 
            title="Resumen"
            title1v="Cantidad"
            title2v="Promedio"
            Total={`$${totalMonto.toFixed(2)}`}
            SubVtotal={data.length.toString()}
            SubStotal={`$${promedioMonto.toFixed(2)}`}
            porcertaje={data.length > 0 ? `${(totalMonto / 10000 * 100).toFixed(1)}%` : '0.0%'}
            SubVporcertaje={`${data.length}`}
            SubSporcertaje={data.length > 0 ? `${(promedioMonto / totalMonto * 100).toFixed(1)}%` : '0.0%'}
            valor={promedioMonto}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatisticsCard 
            title="Tendencia"
            value={data.length > 0 ? `${(totalMonto / data.length / 100).toFixed(1)}%` : '0.0%'}
            icon="trending-up"
            iconColor="success"
            chartColor="#4caf50"
            chartData={data.map((_, index) => index + 1)}
          />
        </Grid>
      </Grid>*/}

      {/* Card principal para el reporte */}
      <Card>
        <CardContent>
          <Typography variant='h4' component='h2' sx={{ mb: 4 }}>
            Reporte de Recargas de Tarjetas
          </Typography>

          {/* Controles para filtrar la búsqueda */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                label="Desde"
                type="date"
                value={fechaDesde}
                onChange={e => setFechaDesde(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                label="Hasta"
                type="date"
                value={fechaHasta}
                onChange={e => setFechaHasta(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={6} display="flex" justifyContent="flex-end">
              <Buttonexport data={data} />
            </Grid>
          </Grid>
          <TarjetasRecargasTable 
            data={data}
            params={params}
            setParams={setParams}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default TarjetaRecargas
