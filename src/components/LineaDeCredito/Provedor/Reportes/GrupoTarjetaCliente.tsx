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
import AddIcon from '@mui/icons-material/Add'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import { GrupoTarjetaClienteTable } from './TableReporte/GrupoTarjetaClienteTable'

const GrupoTarjetaCliente = () => {
  const [selectedCliente, setSelectedCliente] = useState('LEUDI ROSARIO')
  const [searchTerm, setSearchTerm] = useState('')
  const [totalGrupos, setTotalGrupos] = useState(5)
  const [totalSubgrupos, setTotalSubgrupos] = useState(11)
  
  // Simulated data for grupos table
  const [grupos, setGrupos] = useState([
    { 
      id: 1, 
      codigo: 1, 
      nombre: 'Administración', 
      cantidadSubgrupos: 4
    },
    { 
      id: 2, 
      codigo: 2, 
      nombre: 'Desarrollo', 
      cantidadSubgrupos: 3
    },
    { 
      id: 3, 
      codigo: 3, 
      nombre: 'Contabilidad', 
      cantidadSubgrupos: 2
    },
    { 
      id: 4, 
      codigo: 4, 
      nombre: 'Recursos Humanos', 
      cantidadSubgrupos: 1
    },
    { 
      id: 5, 
      codigo: 5, 
      nombre: 'Ventas', 
      cantidadSubgrupos: 1
    }
  ])
  
  // Simulated clients list
  const clientes = [
    'LEUDI ROSARIO',
    'EMPRESA ABC',
    'CORPORACIÓN XYZ',
    'GRUPO DELTA'
  ]
  
  const handleExport = () => {
    // Implementación de exportación
    console.log('Exportando datos...')
    
    // Crear CSV
    const headers = ["CÓDIGO", "NOMBRE DEL GRUPO", "CANTIDAD SUBGRUPOS"]
    const csvContent = [
      headers.join(','),
      ...grupos.map(row => [
        row.codigo,
        row.nombre,
        row.cantidadSubgrupos
      ].join(','))
    ].join('\n')
    
    // Crear blob y descargar
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', 'grupos.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  
  const handleCreateGrupo = () => {
    console.log('Crear nuevo grupo')
    // Aquí iría la lógica para crear un nuevo grupo
  }
  
  return (
    <div>
      {/* Header Cards */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3} alignItems="center" sx={{ mb: 2 }}>
          <Grid item>
            <Typography variant="h4" component="h1">
              Grupos
            </Typography>
          </Grid>
          <Grid item xs />
          
          {/* Grupos Card */}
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
                {totalGrupos}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                Grupos
                <Box component="span" sx={{ ml: 1, color: '#00bcd4' }}>
                  <i className="tabler-circle-check"></i>
                </Box>
              </Typography>
            </Card>
          </Grid>
          
          {/* Subgrupos Card */}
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
        
        {/* Table Controls */}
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
            <Button 
              variant="contained" 
              color="primary" 
              startIcon={<AddIcon />}
              onClick={handleCreateGrupo}
            >
              Crear Grupo
            </Button>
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
          
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={12}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Cliente
              </Typography>
              <CustomTextField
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
              </CustomTextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      {/* Table Section */}
      <GrupoTarjetaClienteTable data={grupos} />
    </div>
  )
}

export default GrupoTarjetaCliente
