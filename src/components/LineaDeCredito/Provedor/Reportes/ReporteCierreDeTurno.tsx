import React, { useState, useEffect } from 'react'

// MUI
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'

import CustomTextField from '@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import { BalanceCard, ProductsCard, StatisticsCard } from './Cards'

import type { CierreDeTurnoData } from './TableCierreDeTurno'
import TableCierreDeTurno from './TableCierreDeTurno'
import { ReporteGetCierreTurno } from '@/libs/CreditcLine/CreditLineCards'

const ReporteCierreDeTurno = () => {
  const [data, setData] = useState<CierreDeTurnoData[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [params, setParams] = useState({
    rows: 10,
    page: 1,
    total: '0'
  })

  const UserInfo = JSON.parse(localStorage.getItem('Userinfo')!)

  const [selectedEmpresa, setSelectedEmpresa] = useState('Temenos Business (122)')
  const [operador, setOperador] = useState('')
  const [fechaCierre, setFechaCierre] = useState(new Date().toISOString().split('T')[0])
  const [turno, setTurno] = useState('Todos')

  const obtenerReporte = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await ReporteGetCierreTurno({
        fecha: fechaCierre,
        empresaid: UserInfo.empresaId
      });
      
      //console.log({response})

      if (response && Array.isArray(response)) {
        const formattedData: CierreDeTurnoData[] = response.map((item, index) => ({
          id: index + 1,
          fecha: fechaCierre,
          rnc: item.rnc || '',
          empresa: item.sucursal || selectedEmpresa,
          operador: item.usuario || '',
          estacion: '', 
          consumos: item.consumos || 0,
          nfc: item.ncf ? item.ncf.toString() : '0',
          tickets: item.tickets || 0
        }));
  
        setData(formattedData);
        setParams(prev => ({
          ...prev,
          total: formattedData.length.toString()
        }));
      } else {
        setError('La respuesta de la API no tiene el formato esperado');
        setData([]);
      }
    } catch (error) {
      console.error("Error al obtener el reporte:", error);
      setError(error instanceof Error ? error.message : 'Error desconocido');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerReporte();
  }, [fechaCierre, UserInfo.empresaId]);

/*
  const handleCrearCierre = () => {
    console.log('Crear Cierre')
  }*/

  const totalPercentage = '0.0%'
  const balanceAmount = '$0.0k'
  const growthPercentage = '0.0%'
  const prepagoData = { percentage: '0.0%', count: '0,0' }
  const creditoData = { percentage: '0.0%', count: '0,0' }
  const impuestoPercentage = '0.0%'
  const productsCount = '0.0k'

  const totalChartData = [40, 20, 60, 30, 70, 40, 50]
  const productsChartData = [60, 50, 40, 45, 50, 30, 20, 10, 30, 15, 20]

  return (
    <div>
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={3}>
          <StatisticsCard
            title='Total'
            value={totalPercentage}
            icon='shopping-cart'
            iconColor='error'
            chartColor='#f44336'
            chartData={totalChartData}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <BalanceCard
            title='Balance'
            title1v='Prepago'
            title2v='Crédito'
            Total={balanceAmount}
            SubVtotal={prepagoData.count}
            SubStotal={creditoData.count}
            porcertaje={growthPercentage}
            SubVporcertaje={prepagoData.percentage}
            SubSporcertaje={creditoData.percentage}
            valor={62.2}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatisticsCard
            title='Impuesto'
            value={impuestoPercentage}
            icon='activity'
            iconColor='warning'
            chartColor='#ff9800'
            chartData={[30, 50, 20, 40, 60, 50, 70]}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <ProductsCard
            title='Productos'
            value={productsCount}
            icon='chart-pie'
            chartColor='#4caf50'
            chartData={productsChartData}
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant='h4' component='h2' sx={{ mb: 4 }}>
            Cierre de Turno
          </Typography>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                label='Empresa'
                value={selectedEmpresa}
                onChange={e => setSelectedEmpresa(e.target.value)}
                fullWidth
              >
                <MenuItem value='Temenos Business (122)'>
                  Temenos Business (122)
                </MenuItem>
                <MenuItem value='Empresa 2'>Empresa 2</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                label='Operador'
                placeholder='Buscar...'
                value={operador}
                onChange={e => setOperador(e.target.value)}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                label='Fecha de cierre'
                type='date'
                value={fechaCierre}
                onChange={e => setFechaCierre(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                label='Turnos'
                value={turno}
                onChange={e => setTurno(e.target.value)}
                fullWidth
              >
                <MenuItem value='Todos'>Todos</MenuItem>
                <MenuItem value='Mañana'>Mañana</MenuItem>
                <MenuItem value='Tarde'>Tarde</MenuItem>
                <MenuItem value='Noche'>Noche</MenuItem>
              </CustomTextField>
            </Grid>
          </Grid>

        {/*<Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item>
              <Button variant='contained' color='primary' onClick={handleCrearCierre}>
                Crear Cierre
              </Button>
            </Grid>
          </Grid>*/}

          <Grid container spacing={2} justifyContent="flex-end"  sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                select
                value={params.rows}
                onChange={e =>
                  setParams(prev => ({ ...prev, rows: Number(e.target.value), page: 1 }))
                }
                label='Filas'
                fullWidth
                className='is-[70px]'
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                placeholder='Buscar en tabla'
                value={globalFilter ?? ''}
                onChange={e => setGlobalFilter(e.target.value)}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant='contained'
                fullWidth
                startIcon={<i className='tabler-search'></i>}
              >
                Buscar
              </Button>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Buttonexport data={data} />
            </Grid>
          </Grid>

          {loading && (
            <Typography variant="body1" sx={{ textAlign: 'center', my: 2 }}>
              Cargando datos...
            </Typography>
          )}

          {error && (
            <Typography variant="body1" color="error" sx={{ textAlign: 'center', my: 2 }}>
              {error}
            </Typography>
          )}

          <TableCierreDeTurno
            data={data}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            params={params}
            setParams={setParams}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default ReporteCierreDeTurno
