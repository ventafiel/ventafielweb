'use client'

import React, { useState, useEffect } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import IconButton from '@mui/material/IconButton'
import SearchIcon from '@mui/icons-material/Search'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import AddIcon from '@mui/icons-material/Add'
import ActivosTable from '../../components/ActivosTable'


export type Activo = {
    id: number
    numero: string
    nombre: string
    categoria: string
    precio: string
    estado: string
    descripcion: string
    avatar?: string
}

const ActivoPage = () => {
    const [searchTerm, setSearchTerm] = useState('')
    const [totalActivos, setTotalActivos] = useState(0)
    const [activos, setActivos] = useState<Activo[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [estadoFilter, setEstadoFilter] = useState('Todos')

    // Fictitious data for the table with avatar placeholder
    const mockActivos: Activo[] = [
        { id: 1, numero: '001', nombre: 'Vehículos', categoria: 'Celebra con', precio: '$5,000', estado: 'Activo', descripcion: 'Vehículo de transporte', avatar: 'https://via.placeholder.com/40' },
        { id: 2, numero: '002', nombre: 'Mobiliario', categoria: 'Celebra con', precio: '$2,500', estado: 'Inactivo', descripcion: 'Muebles de oficina', avatar: 'https://via.placeholder.com/40' },
        { id: 3, numero: '003', nombre: 'Equipos', categoria: 'Celebra con', precio: '$8,000', estado: 'Activo', descripcion: 'Equipos electrónicos', avatar: 'https://via.placeholder.com/40' },
        { id: 4, numero: '004', nombre: 'Inmuebles', categoria: 'Celebra con', precio: '$50,000', estado: 'Activo', descripcion: 'Propiedades', avatar: 'https://via.placeholder.com/40' },
        { id: 5, numero: '005', nombre: 'Herramientas', categoria: 'Celebra con', precio: '$1,200', estado: 'Inactivo', descripcion: 'Herramientas de trabajo', avatar: 'https://via.placeholder.com/40' },
    ]

    // Simulate fetching data
    const fetchActivos = async () => {
        try {
            setLoading(true)
            setError(null)

            // Simulate API call with mock data
            setTimeout(() => {
                setActivos(mockActivos)
                setTotalActivos(mockActivos.length)
                setLoading(false)
            }, 1000)
        } catch (err) {
            console.error('Error al obtener activos:', err)
            setActivos([])
            setTotalActivos(0)
            setError('Error al cargar los datos. Por favor, intenta de nuevo.')
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchActivos()
    }, [])

    const handleExport = () => {
        console.log('Exportando datos...')
        const headers = ["NUMERO", "NOMBRE", "CATEGORIA", "PRECIO", "ESTADO", "DESCRIPCION"]

        const csvContent = [
            headers.join(','),
            ...activos.map(row => [
                row.numero,
                row.nombre,
                row.categoria,
                row.precio,
                row.estado,
                row.descripcion
            ].join(','))
        ].join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.setAttribute('href', url)
        link.setAttribute('download', 'activos.csv')
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    const handleCreateActivo = () => {
        console.log('Crear activo...')

        // Add logic to create a new asset (e.g., open a modal or redirect to a form)
    }

    const handleEstadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setEstadoFilter(event.target.value)
    }

    // Filter activos based on estado if not "Todos"
    const filteredActivos = estadoFilter === 'Todos'
        ? activos
        : activos.filter(activo => activo.estado === estadoFilter)

    return (
        <div>
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Grid container spacing={3} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item>
                        <Typography variant="h4" component="h1">
                            Lista de Activos
                        </Typography>
                    </Grid>
                    <Grid item xs />
                </Grid>

                <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={12} sm={3} md={2}>
                        <CustomTextField
                            select
                            label="Estado"
                            value={estadoFilter}
                            onChange={handleEstadoChange}
                            fullWidth
                        >
                            <MenuItem value="Todos">Todos</MenuItem>
                            <MenuItem value="Activo">Activo</MenuItem>
                            <MenuItem value="Inactivo">Inactivo</MenuItem>
                        </CustomTextField>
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
                            placeholder="Search User"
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
                            Export
                        </Button>
                    </Grid>

                    <Grid item>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<AddIcon />}
                            onClick={handleCreateActivo}
                        >
                            Crear Activo
                        </Button>
                    </Grid>
                </Grid>
            </Box>

            {/* Mostrar estado de carga o error */}
            {loading && <Typography>Cargando datos...</Typography>}
            {error && <Typography color="error">{error}</Typography>}

            {/* Table Section */}
            <ActivosTable data={filteredActivos} searchTerm={searchTerm} />
        </div>
    )
}

export default ActivoPage
