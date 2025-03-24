'use client'

import React, { useState, useEffect } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import IconButton from '@mui/material/IconButton'
import SearchIcon from '@mui/icons-material/Search'
import RemoveIcon from '@mui/icons-material/Remove'

//import AddIcon from '@mui/icons-material/Add'

import FileDownloadIcon from '@mui/icons-material/FileDownload'
import SubGrupoTarjetaClienteTable from './TableCliente/SubGrupoTarjetaClienteTable'
import { GetReporteSubGrupoCliente } from '@/libs/CreditcLine/reportes'
import type { SubGrupoTarjetaCliente as SubGrupoTarjetaClienteType } from '@/types/apps/LineaDeCredito/TarjetaHabienteType';




const SubGrupoTarjetaCliente = () => {
 // const [selectedCliente, setSelectedCliente] = useState('LEUDI ROSARIO')
  const [selectedGrupo, setSelectedGrupo] = useState('Administracion')
  const [searchTerm, setSearchTerm] = useState('')
  const [totalSubgrupos, setTotalSubgrupos] = useState(0)
  const [subgrupos, setSubgrupos] = useState<SubGrupoTarjetaClienteType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /*
  const clientes = [
    'LEUDI ROSARIO',
    'EMPRESA ABC',
    'CORPORACIÓN XYZ',
    'GRUPO DELTA'
  ] */

  const grupos = [
    'Administracion',
    'Desarrollo',
    'Contabilidad',
    'Recursos Humanos',
    'Ventas'
  ] 

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')

  const fetchSubGrupos = async (clienteid: number) => {
    try {
      setLoading(true)
      setError(null)
      const response = await GetReporteSubGrupoCliente(clienteid)
      

      if (Array.isArray(response)) {
        setSubgrupos(response)
        setTotalSubgrupos(response.length)
      } else {
        console.warn('La respuesta no es un array:', response)
        setSubgrupos([])
        setTotalSubgrupos(0)
      }
    } catch (error) {
      console.error('Error al obtener subgrupos:', error)
      setSubgrupos([])
      setTotalSubgrupos(0)
      setError('Error al cargar los datos. Por favor, intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (valor.clienteId) {
      fetchSubGrupos(valor.clienteId)
    } else {
      console.warn('No se encontró clienteId en localStorage')
      setError('No se pudo cargar los datos: clienteId no disponible.')
      setLoading(false)
    }
  }, [valor.clienteId])

  const handleExport = () => {
    console.log('Exportando datos...')
    const headers = ["CLIENTE ID", "GRUPO ID", "SUBGRUPO ID", "NOMBRE"]

    const csvContent = [
      headers.join(','),
      ...subgrupos.map(row => [
        row.clienteid,
        row.grupoid,
        row.subgrupoid,
        row.nombre
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.setAttribute('href', url)
    link.setAttribute('download', 'subgrupos.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  /*
  const handleCreateSubGrupo = () => {
  
    // Aquí iría la lógica para crear un nuevo subgrupo
  }*/

 /* const handleRefresh = () => {
    if (valor.clienteId) {
      fetchSubGrupos(valor.clienteId)
    }
  } */

  return (
    <div>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3} alignItems="center" sx={{ mb: 2 }}>
          <Grid item>
            <Typography variant="h4" component="h1">
              Sub-Grupos
            </Typography>
          </Grid>
          <Grid item xs />
          
          <Grid item>
            <Card 
              sx={{ 
                minWidth: 120, 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                px: 3,
                py: 1,
                borderRadius: 1
              }}
            >
              <Typography variant="body1" fontWeight="bold">
                {totalSubgrupos}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                Subgrupos
                <Box component="span" sx={{ ml: 1, color: '#f44336' }}>
                  <i className="tabler-circle-check"></i>
                </Box>
              </Typography>
            </Card>
          </Grid>
        </Grid>
        
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <CustomTextField
              select
              value="10"
              sx={{ width: 70 }}
            >
              <MenuItem value="10">10</MenuItem>
              <MenuItem value="25">25</MenuItem>
              <MenuItem value="50">50</MenuItem>
              <MenuItem value="100">100</MenuItem>
            </CustomTextField>
          </Grid>
          
          <Grid item xs>
            <CustomTextField
              placeholder="Buscar"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ width: '100%', maxWidth: 300 }}
              InputProps={{
                endAdornment: (
                  <IconButton edge="end" size="small">
                    <SearchIcon />
                  </IconButton>
                )
              }}
            />
          </Grid>
          
          <Grid item>
            <Button 
              variant="outlined" 
              startIcon={<SearchIcon />}
              onClick={() => console.log('Buscando:', searchTerm)}
            >
              Buscar
            </Button>
          </Grid>
          
          <Grid item>
            <Button 
              variant="outlined" 
              startIcon={<FileDownloadIcon />}
              onClick={handleExport}
            >
              Exportar
            </Button>
          </Grid>
          
          <Grid item>
           {/* <Button 
              variant="contained" 
              color="primary" 
              startIcon={<AddIcon />}
              onClick={handleCreateSubGrupo}
            >
              Crear Subgrupo
            </Button> */}
          </Grid>
        </Grid>
      </Box>
      
      {/* Filter Section */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" component="div" sx={{ color: '#03a9f4' }}>
              Filtro
            </Typography>
            <IconButton>
              <RemoveIcon />
            </IconButton>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Cliente
              </Typography>
             {/* <CustomTextField
                select
                fullWidth
                value={selectedCliente}
                onChange={(e) => setSelectedCliente(e.target.value)}
              >
                {clientes.map((cliente) => (
                  <MenuItem key={cliente} value={cliente}>
                    {cliente}
                  </MenuItem>
                ))}
              </CustomTextField> */}
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Grupo
              </Typography>
              <CustomTextField
                select
                fullWidth
                value={selectedGrupo}
                onChange={(e) => setSelectedGrupo(e.target.value)}
              >
                {grupos.map((grupo) => (
                  <MenuItem key={grupo} value={grupo}>
                    {grupo}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Mostrar estado de carga o error */}
      {loading && <Typography>Cargando datos...</Typography>}
      {error && <Typography color="error">{error}</Typography>}
      
      {/* Table Section */}
      <SubGrupoTarjetaClienteTable data={subgrupos} />
    </div>
  )
}

export default SubGrupoTarjetaCliente
