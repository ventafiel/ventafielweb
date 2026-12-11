'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

//import MenuItem from '@mui/material/MenuItem'


//import CustomTextField from '@core/components/mui/TextField'


import Avatar from '@mui/material/Avatar'

import PersonIcon from '@mui/icons-material/Person'

//import FileDownloadIcon from '@mui/icons-material/FileDownload'
import TarjetahabienteTable from './TableCliente/TarjetahabienteTable'
import { GetReporteTarjetBienteCliente, GetReporteTarjetBienteClienteCard } from '@/libs/CreditcLine/reportes'
import type { TarjetaHabienteCliente } from '@/types/apps/LineaDeCredito/TarjetaHabienteType'

// Nueva interfaz para las estadísticas de las tarjetas
export interface TarjetabienteClienCartd {
  tarjetasActivas: number;
  tarjetasInactivas: number;
  total: number;
}

const TarjetabienteCliente = () => {
  /*const [selectedCliente, setSelectedCliente] = useState('LEUDI ROSARIO')
  const [searchTerm, setSearchTerm] = useState('')*/

  const [cardStats, setCardStats] = useState<TarjetabienteClienCartd>({
    tarjetasActivas: 0,
    tarjetasInactivas: 0,
    total: 0
  })

  const [tarjetahabientes, setTarjetahabientes] = useState<TarjetaHabienteCliente[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /*const clientes = [
    'LEUDI ROSARIO',
    'EMPRESA ABC',
    'CORPORACIÓN XYZ',
    'GRUPO DELTA'
  ]*/

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')

  const fetchTarjetahabientes = useCallback(async (clienteid: number) => {
    try {
      setLoading(true)
      setError(null)

      // Obtener los datos de la tabla
      const response = await GetReporteTarjetBienteCliente(clienteid)

      // Obtener las estadísticas de las tarjetas
      const cardResponse = await GetReporteTarjetBienteClienteCard(clienteid)

      // Manejar los datos de la tabla
      if (Array.isArray(response)) {
        setTarjetahabientes(response)
      } else {
        console.warn('La respuesta de la tabla no es un array:', response)
        setTarjetahabientes([])
      }

      // Manejar las estadísticas de las tarjetas
      if (cardResponse && typeof cardResponse === 'object') {
        setCardStats({
          tarjetasActivas: cardResponse.tarjetasActivas || 0,
          tarjetasInactivas: cardResponse.tarjetasInactivas || 0,
          total: cardResponse.total || 0
        })
      } else {
        console.warn('La respuesta de las tarjetas no es válida:', cardResponse)
        setCardStats({ tarjetasActivas: 0, tarjetasInactivas: 0, total: 0 })
      }
    } catch (error) {
      console.error('Error al obtener datos:', error)
      setTarjetahabientes([])
      setCardStats({ tarjetasActivas: 0, tarjetasInactivas: 0, total: 0 })
      setError('Error al cargar los datos. Por favor, intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (valor.clienteId) {
      fetchTarjetahabientes(valor.clienteId)
    } else {
      console.warn('No se encontró clienteId en localStorage')
      setError('No se pudo cargar los datos: clienteId no disponible.')
      setLoading(false)
    }
  }, [valor.clienteId, fetchTarjetahabientes])

  const handleRefresh = useCallback(async () => {
    if (valor.clienteId) {
      await fetchTarjetahabientes(valor.clienteId)
    }
  }, [valor.clienteId, fetchTarjetahabientes])

  return (
    <div>
      {/* Header Cards */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" color="text.secondary" sx={{ mb: 3 }}>
          Tarjetahabientes
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card elevation={2} sx={{ height: '100%' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: '#e0e0e0', mr: 2 }}>
                    <PersonIcon color="primary" />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total
                    </Typography>
                    <Typography variant="h6" component="div" fontWeight="bold">
                      {cardStats.total}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card elevation={2} sx={{ height: '100%' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: '#e0e0e0', mr: 2 }}>
                    <PersonIcon color="info" />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Activos
                    </Typography>
                    <Typography variant="h6" component="div" fontWeight="bold">
                      {cardStats.tarjetasActivas}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card elevation={2} sx={{ height: '100%' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: '#ffcdd2', mr: 2 }}>
                    <PersonIcon sx={{ color: '#f44336' }} />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Inactivos
                    </Typography>
                    <Typography variant="h6" component="div" fontWeight="bold">
                      {cardStats.tarjetasInactivas}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Mostrar estado de carga o error */}
      {loading && <Typography>Cargando datos...</Typography>}
      {error && <Typography color="error">{error}</Typography>}

      {/* Table Section */}
      <TarjetahabienteTable
        data={tarjetahabientes}
        onRefresh={handleRefresh}
        loading={loading}
      />
    </div>
  )
}

export default TarjetabienteCliente
