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
import { ReporteGetEmpresasPrepago, GetClientesReporteConsumo, GetOperarioAndTerminales } from '@/libs/CreditcLine/reportes'
import type { Empresa, Cliente, Terminale } from '@/types/apps/LineaDeCredito/Reportes'

const ReportePorTerminal = () => {
  const [data, setData] = useState<ConsumoPorTerminalData[]>([])
  const [empresas, setEmpresas] = useState<Empresa[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [terminales, setTerminales] = useState<Terminale[]>([])
  const [selectedRnc, setSelectedRnc] = useState('')
  const [selectedEmpresa, setSelectedEmpresa] = useState('')
  const [selectedCliente, setSelectedCliente] = useState('')
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState(new Date().toISOString().split('T')[0])
  const [terminal, setTerminal] = useState('')

  const [params, setParams] = useState({
    rows: 10,
    page: 0,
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

  // Cargar clientes y terminales cuando cambia selectedRnc
  useEffect(() => {
    const fetchClientesAndTerminales = async () => {
      if (selectedRnc) {
        try {
          // Fetch clientes
          const clientesResp = await GetClientesReporteConsumo(selectedRnc)

          setClientes(clientesResp.clientes || [])

          // Fetch terminales
          const terminalesResp = await GetOperarioAndTerminales(selectedRnc)
          
          setTerminales(terminalesResp.terminales || [])
        } catch (error) {
          console.error('Error obteniendo clientes o terminales:', error)
          setClientes([])
          setTerminales([])
        }
      } else {
        setClientes([])
        setTerminales([])
        setSelectedCliente('') // Resetear cliente cuando no hay RNC
        setTerminal('') // Resetear terminal cuando no hay RNC
      }
    }

    fetchClientesAndTerminales()
  }, [selectedRnc])

  // Cargar datos del reporte automáticamente cuando cambian los filtros
  useEffect(() => {
    const fetchReport = async () => {
      if (selectedRnc && fechaDesde && fechaHasta) {
        try {
          const reporte = await ReporteConsumoTerminales({
            rnc_empresa: selectedRnc,
            fecha_desde: fechaDesde,
            fecha_hasta: fechaHasta,
            terminal: terminal || undefined, // filtro por terminar funciona por Id
            clienteid: selectedCliente ? Number(selectedCliente) : 0
          })

          // Add unique IDs to each item
          const uniqueData = reporte ? reporte.map((item: { idTerminal: any }, index: any) => ({
            ...item,
            uniqueId: `item-${index}-${item.idTerminal || ''}-${Date.now()}`
          })) : []

          setData(uniqueData)
          
          // Reset pagination when data changes
          setParams(prev => ({ 
            ...prev, 
            total: (uniqueData.length || 0).toString(),
            page: 0 // Reset to first page (0-based)
          }))
        } catch (error) {
          console.error("Error al obtener el reporte:", error)
          setData([])
          setParams(prev => ({ ...prev, total: "0", page: 0 }))
        }
      } else {
        setData([])
        setParams(prev => ({ ...prev, total: "0", page: 0 }))
      }
    }

    fetchReport()
  }, [selectedRnc, fechaDesde, fechaHasta, terminal, selectedCliente])

  // Manejar cambio de empresa
  const handleEmpresaChange = (value: string) => {
    setSelectedEmpresa(value)
    
    const empresaSeleccionada = empresas.find(emp => emp.nombre === value)

    if (empresaSeleccionada) {
      setSelectedRnc(empresaSeleccionada.rnc)
    } else {
      setSelectedRnc('')
    }
    
    // Resetear cliente y terminal al cambiar empresa
    setSelectedCliente('')
    setTerminal('')
  }

  return (
    <div>
      {/* Tarjetas superiores */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={3}>
          <StatisticsCard 
            title="Total"
            value={data.length > 0 ? `${((data.length / params.rows) * 100).toFixed(1)}%` : '0.0%'}
            icon="shopping-cart"
            iconColor="error"
            chartColor="#f44336"
            chartData={data.map(d => d.totalConsumo || 0)}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <BalanceCard 
            title="Balance"
            title1v="Prepago"
            title2v="Crédito"
            Total={data.length > 0 ? `$${data.reduce((acc, curr) => acc + (curr.totalConsumo || 0), 0).toFixed(1)}k` : '$0.0k'}
            SubVtotal={data.filter(d => d.tipoConsumo === 'P').length.toString()}
            SubStotal={data.filter(d => d.tipoConsumo === 'C').length.toString()}
            porcertaje={data.length > 0 ? `${(data.reduce((acc, curr) => acc + (curr.totalConsumo || 0), 0) / 100).toFixed(1)}%` : '0.0%'}
            SubVporcertaje={data.length > 0 ? `${((data.filter(d => d.tipoConsumo === 'P').length / data.length) * 100).toFixed(1)}%` : '0.0%'}
            SubSporcertaje={data.length > 0 ? `${((data.filter(d => d.tipoConsumo === 'C').length / data.length) * 100).toFixed(1)}%` : '0.0%'}
            valor={data.length > 0 ? data.reduce((acc, curr) => acc + (curr.totalConsumo || 0), 0) / data.length : 0}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <StatisticsCard 
            title="Impuesto"
            value={data.length > 0 ? `${(data.reduce((acc, curr) => acc + (curr.impuesto || 0), 0) / data.length).toFixed(1)}%` : '0.0%'}
            icon="activity"
            iconColor="warning"
            chartColor="#ff9800"
            chartData={data.map(d => d.impuesto || 0)}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <ProductsCard 
            title="Productos"
            value={data.length > 0 ? `${(data.reduce((acc, curr) => acc + (curr.cantidadProductos || 0), 0) / 1000).toFixed(1)}k` : '0.0k'}
            icon="chart-pie"
            chartColor="#4caf50"
            chartData={data.map(d => d.cantidadProductos || 0)}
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
                {empresas.map((empresa, idx) => (
                  <MenuItem key={`empresa-${empresa.rnc}-${idx}`} value={empresa.nombre}>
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
                disabled={!selectedRnc}
              >
                <MenuItem value={0}>Todos</MenuItem>
                {clientes.map((cliente, idx) => (
                  <MenuItem key={`cliente-${cliente.clienteid}-${idx}`} value={cliente.clienteid.toString()}>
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
                disabled={!selectedRnc}
              >
                <MenuItem value="0">Todas</MenuItem>
                {terminales.map((term, idx) => (
                  <MenuItem key={`terminal-${term.idTerminal}-${idx}`} value={term.idTerminal.toString()}>
                    {term.terminal || `Terminal ${term.idTerminal}`}
                  </MenuItem>
                ))}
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
