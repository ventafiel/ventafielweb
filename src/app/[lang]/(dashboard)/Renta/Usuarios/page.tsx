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
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import AddIcon from '@mui/icons-material/Add'
import UsuariosTable from '../components/TableRenta/UsuariosTable'


export type Usuario = {
  id: number
  nombre: string
  correo: string
  telefono: string
  direccion: string
  habilitado: boolean
  avatar?: string // Added for the photo
}

const UsuariosPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [totalUsuarios, setTotalUsuarios] = useState(0)
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fictitious data for the table with avatar placeholder
  const mockUsuarios: Usuario[] = [
    { id: 1, nombre: 'John Doe', correo: 'johndoe@gmail.com', telefono: '809-111-0000', direccion: 'Calle A', habilitado: true, avatar: 'https://via.placeholder.com/40' },
    { id: 2, nombre: 'Franklin Quezada', correo: 'fquezada@utenos.com', telefono: '809-123-4567', direccion: 'Calle B1', habilitado: true, avatar: 'https://via.placeholder.com/40' },
    { id: 3, nombre: 'Prueba Editor', correo: 'probando@utenos.com', telefono: '809-123-4567', direccion: 'Calle Las Mativas', habilitado: true, avatar: 'https://via.placeholder.com/40' },
    { id: 4, nombre: 'Jose Perez', correo: 'jperez@utenos.com', telefono: '809-123-4567', direccion: 'Villa Mella', habilitado: false, avatar: 'https://via.placeholder.com/40' },
    { id: 5, nombre: 'Michael Jordan', correo: 'mjordan@jordan.com', telefono: '809-123-4567', direccion: 'Ensanche la Fé', habilitado: true, avatar: 'https://via.placeholder.com/40' },
    { id: 6, nombre: 'Ramon Torres', correo: 'rtorres@bachata.do', telefono: '809-123-4567', direccion: 'De Higüey a la capital', habilitado: true, avatar: 'https://via.placeholder.com/40' },
    { id: 7, nombre: 'Ramon Torres', correo: 'rtorres@bachata.do', telefono: '809-123-4567', direccion: 'De Higüey a la capital', habilitado: true, avatar: 'https://via.placeholder.com/40' },
    { id: 8, nombre: 'sdfa sdv', correo: 'evasgbs@', telefono: '354-123-4567', direccion: 'fa', habilitado: true, avatar: 'https://via.placeholder.com/40' },
    { id: 9, nombre: 'carlos', correo: 'carineroz31@gmail.com', telefono: '809-123-4567', direccion: 'carlos', habilitado: true, avatar: 'https://via.placeholder.com/40' },
  ]

  // Simulate fetching data
  const fetchUsuarios = async () => {
    try {
      setLoading(true)
      setError(null)
      // Simulate API call with mock data
      setTimeout(() => {
        setUsuarios(mockUsuarios)
        setTotalUsuarios(mockUsuarios.length)
        setLoading(false)
      }, 1000)
    } catch (err) {
      console.error('Error al obtener usuarios:', err)
      setUsuarios([])
      setTotalUsuarios(0)
      setError('Error al cargar los datos. Por favor, intenta de nuevo.')
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsuarios()
  }, [])

  const handleExport = () => {
    console.log('Exportando datos...')
    const headers = ["ID", "NOMBRE", "CORREO", "TELÉFONO", "DIRECCIÓN", "HABILITADO"]

    const csvContent = [
      headers.join(','),
      ...usuarios.map(row => [
        row.id,
        row.nombre,
        row.correo,
        row.telefono,
        row.direccion,
        row.habilitado ? 'Sí' : 'No'
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.setAttribute('href', url)
    link.setAttribute('download', 'usuarios.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleCreateUsuario = () => {
    console.log('Crear usuario...')
    // Add logic to create a new user (e.g., open a modal or redirect to a form)
  }

  return (
    <div>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3} alignItems="center" sx={{ mb: 2 }}>
          <Grid item>
            <Typography variant="h4" component="h1">
              Lista de Usuarios
            </Typography>
          </Grid>
          <Grid item xs />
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
              onClick={handleCreateUsuario}
            >
              Crear
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Mostrar estado de carga o error */}
      {loading && <Typography>Cargando datos...</Typography>}
      {error && <Typography color="error">{error}</Typography>}

      {/* Table Section */}
      <UsuariosTable data={usuarios} searchTerm={searchTerm} />
    </div>
  )
}

export default UsuariosPage
