'use client'

import React, { useState, useEffect } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import { StatisticsCard, BalanceCard } from './Cards'
import type { TarjetaRecargaData } from './TableReporte/TarjetasRecargasTable'
import TarjetasRecargasTable from './TableReporte/TarjetasRecargasTable'

const TarjetaRecargas = () => {
  const [data, setData] = useState<TarjetaRecargaData[]>([])
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState(new Date().toISOString().split('T')[0])

  const [params, setParams] = useState({
    rows: 10,
    page: 0,
    total: '0'
  })
  
  // Datos de ejemplo para simular la respuesta de API
  const mockData: TarjetaRecargaData[] = [
    {
      id: 1,
      fecha: '2025-03-15',
      tarjetahabiente: 'Juan Pérez',
      tarjetaID: 'CARD-4578-9632',
      monto: 1500.00,
      concepto: 'Recarga mensual'
    },
    {
      id: 2,
      fecha: '2025-03-18',
      tarjetahabiente: 'María Rodríguez',
      tarjetaID: 'CARD-7845-1236',
      monto: 2000.00,
      concepto: 'Recarga especial'
    },
    {
      id: 3,
      fecha: '2025-03-20',
      tarjetahabiente: 'Carlos González',
      tarjetaID: 'CARD-9632-4567',
      monto: 1000.00,
      concepto: 'Crédito adicional'
    },
    {
      id: 4,
      fecha: '2025-03-25',
      tarjetahabiente: 'Laura Martínez',
      tarjetaID: 'CARD-1234-5678',
      monto: 3000.00,
      concepto: 'Recarga corporativa'
    }
  ]

  // Simular carga de datos cuando cambian los filtros
  useEffect(() => {
    const fetchData = async () => {
      if (fechaDesde && fechaHasta) {
        try {
          // Simular llamada a API con delay
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Filtrar por fecha en datos de ejemplo
          const filteredData = mockData.filter(item => {
            const itemDate = new Date(item.fecha)
            const desde = new Date(fechaDesde)
            const hasta = new Date(fechaHasta)
            
            return itemDate >= desde && itemDate <= hasta
          })
          
          // Agregar IDs únicos para la tabla
          const uniqueData = filteredData.map((item, index) => ({
            ...item,
            uniqueId: `recarga-${item.id}-${index}-${Date.now()}`
          }))
          
          setData(uniqueData)
          
          // Actualizar la paginación
          setParams(prev => ({
            ...prev,
            total: uniqueData.length.toString(),
            page: 0
          }))
        } catch (error) {
          console.error("Error al obtener datos de recargas:", error)
          setData([])
          setParams(prev => ({ ...prev, total: "0", page: 0 }))
        }
      } else {
        setData([])
        setParams(prev => ({ ...prev, total: "0", page: 0 }))
      }
    }
    
    fetchData()
  }, [fechaDesde, fechaHasta])
  
  // Calcular totales para las tarjetas de estadísticas
  const totalMonto = data.reduce((acc, item) => acc + item.monto, 0)
  const promedioMonto = data.length > 0 ? totalMonto / data.length : 0
  
  return (
    <div>
      {/* Tarjetas superiores */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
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
      </Grid>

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

          {/* Mostrar la tabla con los datos */}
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
