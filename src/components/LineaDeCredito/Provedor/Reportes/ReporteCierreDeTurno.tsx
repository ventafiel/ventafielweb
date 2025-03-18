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

import type { CierreDeTurnoData } from './TableCierreDeTurno'
import TableCierreDeTurno from './TableCierreDeTurno'
import { ReporteGetCierreTurno } from '@/libs/CreditcLine/CreditLineCards'
import { ReporteGetEmpresasPrepago } from '@/libs/CreditcLine/reportes'
import type { Empresa } from '@/types/apps/LineaDeCredito/Reportes'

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

  // Add state for companies
  const [empresas, setEmpresas] = useState<Empresa[]>([])
  const [selectedEmpresa, setSelectedEmpresa] = useState('')
  const [selectedRnc, setSelectedRnc] = useState('')

  //const [operador, setOperador] = useState('')
  const [fechaCierre, setFechaCierre] = useState(new Date().toISOString().split('T')[0])
  const [turno, setTurno] = useState('Todos')

  // Fetch companies when component mounts
  useEffect(() => {
    const fetchEmpresas = async () => {
      try {
        const resp = await ReporteGetEmpresasPrepago()

        setEmpresas(resp.empresas || [])
        
        // Set default selected company if available
        if (resp.empresas && resp.empresas.length > 0) {
          setSelectedEmpresa(resp.empresas[0].nombre)
          setSelectedRnc(resp.empresas[0].rnc)
        }
      } catch (error) {
        console.error('Error obteniendo empresas:', error)
        setEmpresas([])
      }
    }

    fetchEmpresas()
  }, [])

  // Handle empresa change to update RNC
  const handleEmpresaChange = (value: string) => {
    setSelectedEmpresa(value)
    
    const empresaSeleccionada = empresas.find(emp => emp.nombre === value)

    if (empresaSeleccionada) {
      setSelectedRnc(empresaSeleccionada.rnc)
    } else {
      setSelectedRnc('')
    }
  }

  const obtenerReporte = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await ReporteGetCierreTurno({
        fecha: fechaCierre,
        empresaid: UserInfo.empresaId,
        rnc: selectedRnc // Passing the selected RNC with the parameter name matching the function definition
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

  // Update useEffect to include selectedRnc in dependencies
  useEffect(() => {
    if (selectedRnc) {
      obtenerReporte();
    }
  }, [fechaCierre, UserInfo.empresaId, selectedRnc]);

  return (
    <div>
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
                onChange={e => handleEmpresaChange(e.target.value)}
                fullWidth
              >
                {empresas.map(empresa => (
                  <MenuItem key={empresa.rnc} value={empresa.nombre}>
                    {empresa.nombre}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

          {/*  <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                label='Operador'
                placeholder='Buscar...'
                value={operador}
                onChange={e => setOperador(e.target.value)}
                fullWidth
              />
            </Grid>*/}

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
