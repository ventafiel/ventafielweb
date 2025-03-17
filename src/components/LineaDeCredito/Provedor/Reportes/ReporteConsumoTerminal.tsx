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
import { ReporteGetEmpresasPrepago, GetClientesReporteConsumo } from '@/libs/CreditcLine/reportes'

const ReportePorTerminal = () => {
  const [data, setData] = useState<ConsumoPorTerminalData[]>([])
  const [empresas, setEmpresas] = useState([])
  const [clientes, setClientes] = useState([])
  const [selectedRnc, setSelectedRnc] = useState('')
  const [selectedEmpresa, setSelectedEmpresa] = useState('')
  const [selectedCliente, setSelectedCliente] = useState('')
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState(new Date().toISOString().split('T')[0])
  const [terminal, setTerminal] = useState('')

  const [params, setParams] = useState({
    rows: 10,
    page: 1,
    total: '0'
  })

  // Cargar empresas al iniciar el componente
  useEffect(() => {
    const fetchEmpresas = async () => {
      try {
        const resp = await ReporteGetEmpresasPrepago()
        setEmpresas(resp.empresas || [])
      } catch (error) {
        console.error('Error obteniendo empresas:', error)
      }
    }

    fetchEmpresas()
  }, [])

  // Cargar clientes cuando cambia la empresa seleccionada
  useEffect(() => {
    const fetchClientes = async () => {
      if (selectedRnc) {
        try {
          const resp = await GetClientesReporteConsumo(selectedRnc)
          setClientes(resp.clientes || [])
        } catch (error) {
          console.error('Error obteniendo clientes:', error)
          setClientes([])
        }
      } else {
        setClientes([])
      }
    }

    fetchClientes()
  }, [selectedRnc])

  // Cargar datos del reporte cuando cambian los filtros
  useEffect(() => {
    if (selectedRnc && fechaDesde && fechaHasta) {
      const fetchReport = async () => {
        try {
          const reporte = await ReporteConsumoTerminales({
            rnc_empresa: selectedRnc,
            fecha_desde: fechaDesde,
            fecha_hasta: fechaHasta,
            terminal: terminal,
            clienteid: selectedCliente ? Number(selectedCliente) : 0
          })

          setData(reporte || [])
          setParams(prev => ({ ...prev, total: (reporte?.length || 0).toString() }))
        } catch (error) {
          console.error("Error al obtener el reporte:", error)
        }
      }

      fetchReport()
    }
  }, [selectedRnc, fechaDesde, fechaHasta, terminal, selectedCliente])

  // Manejar cambio de empresa
  const handleEmpresaChange = (value) => {
    setSelectedEmpresa(value)
    
    // Encontrar la empresa seleccionada y obtener su RNC
    const empresaSeleccionada = empresas.find(emp => emp.nombre === value)
    if (empresaSeleccionada) {
      setSelectedRnc(empresaSeleccionada.rnc)
    } else {
      setSelectedRnc('')
    }
    
    // Resetear cliente
    setSelectedCliente('')
  }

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
                value={selectedEmpresa}
                onChange={e => handleEmpresaChange(e.target.value)}
                fullWidth
              >
                <MenuItem value="">Seleccionar empresa</MenuItem>
                {empresas.map(empresa => (
                  <MenuItem key={empresa.rnc} value={empresa.nombre}>
                    {empresa.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <CustomTextField
                select
                label="Cliente"
                value={selectedCliente}
                onChange={e => setSelectedCliente(e.target.value)}
                fullWidth
                disabled={!selectedRnc || clientes.length === 0}
              >
                <MenuItem value="">Todos</MenuItem>
                {clientes.map(cliente => (
                  <MenuItem key={cliente.clienteid} value={cliente.clienteid.toString()}>
                    {cliente.nombre}
                  </MenuItem>
                ))}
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
                <MenuItem value="">Todas</MenuItem>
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
