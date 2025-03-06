'use client'

import React, { useState, useEffect } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import CustomTextField from '@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'




import { BalanceCard, ProductsCard, StatisticsCard } from './Cards'


import type { ConsumoPorTerminalData } from './TableReporte/ConsumoTablePorTerminal'
import ConsumoTablePorTerminal from './TableReporte/ConsumoTablePorTerminal'
import { ReporteConsumoTerminales } from '@/libs/CreditcLine/CreditLineCards'


const mockDataPorTerminal: ConsumoPorTerminalData[] = [
  { terminal: 'Tennos', cantidad: 10, monto: 1500.75 },
  { terminal: 'Terminal B', cantidad: 5, monto: 850.00 },

]

const ReportePorTerminal = () => {

  const [data, setData] = useState<ConsumoPorTerminalData[]>(mockDataPorTerminal)
  const [empresa, setEmpresa] = useState('')
  const [cliente, setCliente] = useState('')
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState(new Date().toISOString().split('T')[0])
  const [terminal, setTerminal] = useState('')

  const [params, setParams] = useState({
    rows: 10,
    page: 1,
    total: mockDataPorTerminal.length.toString()
  })

  // Limpiar datos al iniciar (puedes omitirlo si prefieres)
  useEffect(() => {
    setData([])
  }, [])
  const { rnc } = JSON.parse(localStorage.getItem('Values')!)

  useEffect(() => {

    if (empresa && fechaDesde && fechaHasta) {
      const fetchReport = async () => {
        try {
          const reporte = await ReporteConsumoTerminales({
            rnc_empresa: rnc,
            fecha_desde: fechaDesde,
            fecha_hasta: fechaHasta,
            terminal: terminal,
            clienteid: cliente ? Number(cliente) : 0
          })

          console.log("fecha:",fechaDesde)
          console.log("Datos del reporte:", reporte)
          setData(reporte)
        } catch (error) {
          console.error("Error al obtener el reporte:", error)
        }
      }

      fetchReport()
    }
  }, [empresa, fechaDesde, fechaHasta, terminal, cliente, rnc])

  return (
    <div>
      {/* Tarjetas superiores */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={3}>
          <StatisticsCard 
            title="Total"
            value="0.0%"
            icon="shopping-cart"
            iconColor="error"
            chartColor="#f44336"
            chartData={[40, 20, 60, 30, 70, 40, 50]}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <BalanceCard 
            title="Balance"
            title1v="Prepago"
            title2v="Crédito"
            Total="$42.5k"
            SubVtotal="6,440"
            SubStotal="12,749"
            porcertaje="18.2%"
            SubVporcertaje="62.2%"
            SubSporcertaje="25.5%"
            valor={62.2} 
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <StatisticsCard 
            title="Impuesto"
            value="0.0%"
            icon="activity"
            iconColor="warning"
            chartColor="#ff9800"
            chartData={[30, 50, 20, 40, 60, 50, 70]}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <ProductsCard 
            title="Productos"
            value="0.0k"
            icon="chart-pie"
            chartColor="#4caf50"
            chartData={[60, 50, 40, 45, 50, 30, 20, 10, 30, 15, 20]}
          />
        </Grid>
      </Grid>

      {/* Card principal para el reporte */}
      <Card>
        <CardContent>
          <Typography variant='h4' component='h2' sx={{ mb: 4 }}>
            Consumo por Terminal
          </Typography>

          {/* Controles para filtrar la búsqueda */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={2}>
              <CustomTextField
                select
                label="Empresa"
                value={empresa}
                onChange={e => setEmpresa(e.target.value)}
                fullWidth
              >
                <MenuItem value="Empresa 1">Temenos Business (1222)</MenuItem>
                <MenuItem value="Empresa 2">Empresa 2</MenuItem>
                <MenuItem value="Empresa 3">Empresa 3</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <CustomTextField
                select
                label="Cliente"
                value={cliente}
                onChange={e => setCliente(e.target.value)}
                fullWidth
              >
                <MenuItem value="1">Cliente A</MenuItem>
                <MenuItem value="2">Cliente B</MenuItem>
                <MenuItem value="3">Cliente C</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <CustomTextField
                label="Desde"
                type="date"
                value={fechaDesde}
                onChange={e => setFechaDesde(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <CustomTextField
                label="Hasta"
                type="date"
                value={fechaHasta}
                onChange={e => setFechaHasta(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <CustomTextField
                select
                label="Terminal"
                value={terminal}
                onChange={e => setTerminal(e.target.value)}
                fullWidth
              >
                <MenuItem value="Terminal A">Terminal A</MenuItem>
                <MenuItem value="Terminal B">Terminal B</MenuItem>
                <MenuItem value="Terminal C">Terminal C</MenuItem>
                <MenuItem value="Terminal D">Terminal D</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2} display="flex" justifyContent="flex-end">
              <Buttonexport data={data} />
            </Grid>
          </Grid>

          {/* Mostrar la tabla con los datos */}
          <ConsumoTablePorTerminal 
            data={data}
            params={params}
            setParams={setParams}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default ReportePorTerminal
