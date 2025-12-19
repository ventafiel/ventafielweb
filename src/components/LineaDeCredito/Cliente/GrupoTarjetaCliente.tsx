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
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import Alert from '@mui/material/Alert'
import { GrupoTarjetaClienteTable } from './TableCliente/GrupoTarjetaClienteTable'
import { GetReporteGrupoCliente } from '@/libs/CreditcLine/reportes'
import { EliminarGrupo } from '@/libs/CreditcLine/Cliente/Tarjeta'
import type { GrupoTarjetaCliente as GrupoTarjetaClienteType } from '@/types/apps/LineaDeCredito/TarjetaHabienteType'
import CrearGrupoDialog from './CrearGrupoDialog'
import ModificarGrupoDialog from './ModificarGrupoDialog'
import VerSubgruposDialog from './VerSubgruposDialog'

const GrupoTarjetaCliente = () => {
  const [totalGrupos, setTotalGrupos] = useState(0)
  const [totalSubgrupos, setTotalSubgrupos] = useState(0)
  const [grupos, setGrupos] = useState<GrupoTarjetaClienteType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Estado para el diálogo de crear grupo
  const [openCrearDialog, setOpenCrearDialog] = useState(false)

  // Estados para el diálogo de modificar
  const [openModificarDialog, setOpenModificarDialog] = useState(false)
  const [selectedGrupo, setSelectedGrupo] = useState<{ grupoid: number; nombre: string } | null>(null)

  // Estados para el diálogo de subgrupos
  const [openSubgruposDialog, setOpenSubgruposDialog] = useState(false)
  const [selectedGrupoSubgrupos, setSelectedGrupoSubgrupos] = useState<GrupoTarjetaClienteType | null>(null)

  // Estado para el diálogo de confirmación de eliminación - ELIMINAR
  // const [openEliminarDialog, setOpenEliminarDialog] = useState(false)
  const [grupoToDelete, setGrupoToDelete] = useState<GrupoTarjetaClienteType | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Estado para alertas
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')


  const fetchGrupos = async (clienteid: number) => {
    try {
      setLoading(true)
      setError(null)
      const response = await GetReporteGrupoCliente(clienteid)



      if (Array.isArray(response)) {
        setGrupos(response)

        // Calcular estadísticas desde los datos

        const uniqueGrupos = new Set(response.map(g => g.grupoid)).size
        const uniqueSubgrupos = new Set(response.map(g => g.subgrupoid)).size

        setTotalGrupos(uniqueGrupos)
        setTotalSubgrupos(uniqueSubgrupos)
      } else {

        setGrupos([])
        setTotalGrupos(0)
        setTotalSubgrupos(0)
      }
    } catch (error) {

      setGrupos([])
      setTotalGrupos(0)
      setTotalSubgrupos(0)
      setError('Error al cargar los datos. Por favor, intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (valor.clienteId) {
      fetchGrupos(valor.clienteId)
    } else {

      setError('No se pudo cargar los datos: clienteId no disponible.')
      setLoading(false)
    }
  }, [valor.clienteId])

  const handleExport = () => {

    const headers = ["CLIENTE ID", "GRUPO ID", "SUBGRUPO ID", "NOMBRE"]

    const csvContent = [
      headers.join(','),
      ...grupos.map(row => [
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
    link.setAttribute('download', 'grupos.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleRefresh = () => {
    if (valor.clienteId) {
      fetchGrupos(valor.clienteId)
    }
  }

  const handleCrearGrupo = () => {
    setOpenCrearDialog(true)
  }

  const handleCloseCrearDialog = () => {
    setOpenCrearDialog(false)
  }

  const handleModificar = (grupo: GrupoTarjetaClienteType) => {
    setSelectedGrupo({
      grupoid: grupo.grupoid,
      nombre: grupo.nombre
    })
    setOpenModificarDialog(true)
  }

  const handleCloseModificarDialog = () => {
    setOpenModificarDialog(false)
    setSelectedGrupo(null)
  }

  const handleVerSubgrupos = (grupo: GrupoTarjetaClienteType) => {
    setSelectedGrupoSubgrupos(grupo)
    setOpenSubgruposDialog(true)
  }

  const handleCloseSubgruposDialog = () => {
    setOpenSubgruposDialog(false)
    setSelectedGrupoSubgrupos(null)
  }

  const handleEliminar = async (grupo: GrupoTarjetaClienteType) => {
    setIsDeleting(true)

    try {
      const response = await EliminarGrupo({
        clienteid: valor.clienteId,
        areaid: grupo.grupoid
      })

      const responseText = JSON.stringify(response).toLowerCase()

      const isSuccess = response.success ||
        responseText.includes('correctamente') ||
        responseText.includes('exitosamente') ||
        responseText.includes('eliminado')

      if (isSuccess) {
        setAlert({
          message: 'Grupo eliminado exitosamente',
          severity: 'success'
        })
        handleRefresh()
      } else {
        throw new Error(response.message || 'Error al eliminar grupo')
      }
    } catch (error) {
      console.error('Error al eliminar grupo:', error)
      setAlert({
        message: 'Error al eliminar grupo. Por favor, intenta de nuevo.',
        severity: 'error'
      })
    } finally {
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null)
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [alert])

  return (
    <div>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}

      <Card sx={{ mb: 4 }}>
        <CardContent>
          {/* Header Cards */}
          <Box sx={{ mb: 4 }}>
            <Grid container spacing={3} alignItems="center" sx={{ mb: 2 }}>
              <Grid item>
                <Typography variant="h4" component="h1">
                  Grupos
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
          </Box>
          <Grid container spacing={3} alignItems="center">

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
                {/* <CustomTextField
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
            />*/}
              </Grid>

              <Grid item>
                <Button
                  variant="outlined"
                  startIcon={<SearchIcon />}
                  onClick={handleRefresh}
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
                  onClick={handleCrearGrupo}
                >
                  Crear nuevo grupo
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading && <Typography>Cargando datos...</Typography>}
      {error && <Typography color="error">{error}</Typography>}

      <GrupoTarjetaClienteTable
        data={grupos}
        onModificar={handleModificar}
        onVerSubgrupos={handleVerSubgrupos}
        onEliminar={handleEliminar}
      />

      {/* Diálogo de Crear Grupo */}
      <CrearGrupoDialog
        open={openCrearDialog}
        onClose={handleCloseCrearDialog}
        onSuccess={handleRefresh}
      />

      {/* Diálogo de Modificar Grupo */}
      <ModificarGrupoDialog
        open={openModificarDialog}
        onClose={handleCloseModificarDialog}
        data={selectedGrupo}
        onSuccess={handleRefresh}
      />

      {/* Diálogo de Ver Subgrupos */}
      <VerSubgruposDialog
        open={openSubgruposDialog}
        onClose={handleCloseSubgruposDialog}
        grupoId={selectedGrupoSubgrupos?.grupoid || null}
        grupoNombre={selectedGrupoSubgrupos?.nombre || ''}
      />

      {/* ELIMINAR TODO EL DIÁLOGO DE CONFIRMACIÓN */}
    </div>
  )
}

export default GrupoTarjetaCliente
