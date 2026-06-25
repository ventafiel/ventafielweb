// components/Renta/ActivosContent.tsx
'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import IconButton from '@mui/material/IconButton'
import SearchIcon from '@mui/icons-material/Search'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import AddIcon from '@mui/icons-material/Add'
import { useRouter } from 'next/navigation'
import { GetAllActivosByEmpresaId, DeleteActivosById, PutActivoUpdate, GetActivoById } from '@/libs/RentaApi/ActivosRequest'
import { getAllActivoCategoriaByEmpresaId } from '@/libs/RentaApi/CategoriasRequest'
import ActivosTable from './ActivosTable'
import EditarActivo from '../EditarActivo';
import type { Activo, Categoria } from '@/libs/Renta/RentaConfiguraciones';
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

// Interfaces


interface ActivosContentProps {
  onCreateActivo: () => void
}


const ActivosContent: React.FC<ActivosContentProps> = ({ onCreateActivo }) => {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [totalActivos, setTotalActivos] = useState(0)
  const [activos, setActivos] = useState<Activo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [estadoFilter, setEstadoFilter] = useState('Todos')
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [openEditDialog, setOpenEditDialog] = useState(false)
  const [openViewDialog, setOpenViewDialog] = useState(false)
  const [, setIsEditing] = useState(false)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [selectedActivo, setSelectedActivo] = useState<Activo | null>(null)
  const [viewLoading, setViewLoading] = useState(false)
  const [viewError, setViewError] = useState<string | null>(null)

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')
  const empresaId = valor.empresaId

  const fetchActivos = useCallback(async () => {
    if (!empresaId) {
      setError('No se encontró el ID de la empresa.')
      setLoading(false)

      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await GetAllActivosByEmpresaId(empresaId)

      const formattedActivos: Activo[] = data.map((item: any) => ({
        id: item.id,
        numero: item.codigoSerial || item.referenciaPlaca || 'N/A',
        nombre: item.nombre || 'Sin nombre',
        categoria: item.categoriaName || item.categoria || 'Sin categoría',
        precio: `$${(item.precio || 0).toLocaleString()}`,
        estado: item.modalidadRenta === 'Disponible' ? 'Activo' : 'Inactivo',
        descripcion: item.descripcion || 'Sin descripción',
        avatar: item.imagen?.url || item.imagenUrl || undefined,
      }))


      setActivos(formattedActivos)
      setTotalActivos(formattedActivos.length)
      setLoading(false)
    } catch (err) {
      console.error('Error al obtener activos:', err)
      setActivos([])
      setTotalActivos(0)
      setError('Error al cargar los datos. Por favor, intenta de nuevo.')
      setLoading(false)
    }
  }, [empresaId])

  const fetchCategorias = useCallback(async () => {
    if (!empresaId) {
      setError('No se encontró el ID de la empresa para cargar categorías.')

      return
    }

    try {
      const data = await getAllActivoCategoriaByEmpresaId(empresaId)

      setCategorias(data)
    } catch (err) {
      console.error('Error al obtener categorías:', err)
      setCategorias([])
      setError('Error al cargar las categorías. Por favor, intenta de nuevo.')
    }
  }, [empresaId])

  const handleDeleteActivo = async (id: number) => {
    try {
      await DeleteActivosById({ id, empresaid: valor.empresaId, usuarioid: valor.usuarioid })
      setActivos((prev) => prev.filter((activo) => activo.id !== id))
      setTotalActivos((prev) => prev - 1)
    } catch (err) {
      setError(`No se pudo eliminar el activo: ${err instanceof Error ? err.message : String(err)}`)
    }
  }



  const handleEditActivo = (activo: Activo) => {
    setSelectedActivo(activo)
    setOpenEditDialog(true)
  }


  // esta funcion cambia el estado del activo
  const handleToggleStatus = async (activo: Activo) => {
    setSelectedActivo(activo)

    // verifica si esta activo o inactivo ,si esta activo envia H para que el backend entienda que es inactivo
    const modalidadRenta = activo.estado === 'Activo' ? 'H' : 'Disponible' //TODO: puse una H porque eso espera el backend ,HAY QUE ARREGLARLO

    const updateParams = {
      id: activo.id,
      empresaId: empresaId,
      nombre: activo.nombre,
      codigoSerial: activo.numero,
      referenciaPlaca: '',
      descripcion: activo.descripcion,
      precio: Number(activo.precio?.replace('$', '').replace(/,/g, '')) || 0,
      modalidadRenta: modalidadRenta,
      minimoRenta: 0,
      categoriaActivoId: 2,
      categoriaName: activo.categoria,
      imagenUrl: activo.avatar || '',
    }

    try {
      await PutActivoUpdate({ ...updateParams, usuarioid: valor.usuarioid })

      const updatedActivo: Activo = {
        ...activo,
        estado: modalidadRenta === 'Disponible' ? 'Activo' : 'Inactivo',
      }

      setActivos((prev) =>
        prev.map((a) => (a.id === updatedActivo.id ? updatedActivo : a))
      )
    } catch (error) {
      console.error('Error al cambiar el estado del activo:', error)
    }
  }


  const handleViewActivo = async (id: number) => {
    setViewLoading(true);
    setViewError(null);
    setOpenViewDialog(true);

    try {
      const data = await GetActivoById(id);

      // Mapear los datos recibidos a la estructura Activo
      const activo: Activo = {
        id: data.id,
        numero: data.codigoSerial || data.referenciaPlaca || 'N/A',
        nombre: data.nombre,
        categoria: data.categoriaName,
        precio: `$${data.precio?.toLocaleString()}`,
        estado: data.modalidadRenta === 'Disponible' ? 'Activo' : 'Inactivo',
        descripcion: data.descripcion,
        avatar: data.imagen?.url || undefined,
      };

      setSelectedActivo(activo);
    } catch (err) {
      setViewError('No se pudo cargar el detalle del activo.');
      setSelectedActivo(null);
    } finally {
      setViewLoading(false);
    }
  }

  const handleCalendarActivo = (activo: Activo) => {
    localStorage.setItem('ActivoCalendario', JSON.stringify(activo))
    router.push('/Renta/Calendario')
  }

  const handleEditSubmit = async (params: any) => {
    if (!empresaId) {
      setError('No se encontró el ID de la empresa.')

      return
    }

    setIsEditing(true)

    try {
      const updateParams = {
        id: params.id,
        empresaId: empresaId,
        nombre: params.nombre,
        codigoSerial: params.codigoSerial,
        referenciaPlaca: params.referenciaPlaca,
        descripcion: params.descripcion,
        precio: params.precio,
        modalidadRenta: params.modalidadRenta,
        minimoRenta: params.minimoRenta,
        categoriaActivoId: params.categoriaActivoId,
        categoriaName: params.categoriaName,
        imagenUrl: params.imagenUrl,
      }

      await PutActivoUpdate({ ...updateParams, usuarioid: valor.usuarioid })

      const updatedActivo: Activo = {
        id: params.id,
        numero: params.codigoSerial || params.referenciaPlaca || 'N/A',
        nombre: params.nombre,
        categoria: params.categoriaName,
        precio: `$${params.precio.toLocaleString()}`,
        estado: params.modalidadRenta === 'Disponible' ? 'Activo' : 'Inactivo',
        descripcion: params.descripcion,
        avatar: params.imagenUrl || undefined,
      }

      setActivos((prev) => prev.map((activo) => (activo.id === updatedActivo.id ? updatedActivo : activo)))
      setOpenEditDialog(false)
      setError(null)
    } catch (err) {
      setError(`No se pudo actualizar el activo: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setIsEditing(false)
    }
  }

  useEffect(() => {
    fetchActivos()
    fetchCategorias()
  }, [empresaId, fetchActivos, fetchCategorias])

  const handleExport = () => {
    const headers = ['NUMERO', 'NOMBRE', 'CATEGORIA', 'PRECIO', 'ESTADO', 'DESCRIPCION']
    const csvContent = [headers.join(','), ...activos.map((row) => [row.numero, row.nombre, row.categoria, row.precio, row.estado, row.descripcion].join(','))].join('\n')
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

  const handleEstadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEstadoFilter(event.target.value)
  }

  const filteredActivos = estadoFilter === 'Todos' ? activos : activos.filter((activo) => activo.estado === estadoFilter)

  return (
    <div>

      {!openEditDialog && !openViewDialog && (

        <Box sx={{ mb: 4 }}>
          <Grid container spacing={3} alignItems="center" sx={{ mb: 2 }}>

            <Grid item>
              <Typography variant="h4" component="h1">Lista de Activos</Typography>
            </Grid>
            <Grid item xs />
          </Grid>

          <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={2}>
              <CustomTextField select label="Estado" value={estadoFilter} onChange={handleEstadoChange} fullWidth>
                <MenuItem value="Todos">Todos</MenuItem>
                <MenuItem value="Activo">Activo</MenuItem>
                <MenuItem value="Inactivo">Inactivo</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6} >
              <CustomTextField
              label='Buscar Categoria'
                placeholder="Buscar Activo"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ width: '100%', maxWidth: 300}}
                InputProps={{ endAdornment: <IconButton edge="end" size="small"><SearchIcon /></IconButton> }}
              />
            </Grid>

            <Grid item xs={12} sm="auto" sx={{ ml: { sm: 'auto' }}}>
              <CustomTextField select value={rowsPerPage.toString()} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRowsPerPage(Number(e.target.value))} sx={{ width: 70 }}>
                <MenuItem value="10">10</MenuItem>
                <MenuItem value="25">25</MenuItem>
                <MenuItem value="50">50</MenuItem>
                <MenuItem value="100">100</MenuItem>
              </CustomTextField>
            </Grid>

            <Grid item>
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ACTIVO_RENTA}>
                <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleExport}>Exportar</Button>
              </AccionPermisoWrapper>
            </Grid>

            <Grid item>
              <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_ACTIVO_RENTA}>
                <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={onCreateActivo}>Crear Activo</Button>
              </AccionPermisoWrapper>
            </Grid>
          </Grid>
        </Box>
      )}

      {openEditDialog && (
        <EditarActivo
          onClose={() => setOpenEditDialog(false)}
          onSubmit={handleEditSubmit}
          categorias={categorias}
          activo={selectedActivo}
        />
      )}

      {openViewDialog && (
        <>

          {viewLoading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>Cargando...</Box>
          ) : viewError ? (
            <Box sx={{ p: 4, textAlign: 'center', color: 'error.main' }}>{viewError}</Box>
          ) : (
            <EditarActivo
              onClose={() => setOpenViewDialog(false)}
              onSubmit={handleEditSubmit}
              categorias={categorias}
              activo={selectedActivo}
              readOnly={true}
            />
          )}
        </>
      )}

      {!openEditDialog && !openViewDialog && (
        <ActivosTable
          data={filteredActivos}
          searchTerm={searchTerm}
          rowsPerPage={rowsPerPage}
          loading={loading}
          error={error}
          onDelete={handleDeleteActivo}
          onEdit={handleEditActivo}
          onView={handleViewActivo}
          onCalendar={handleCalendarActivo}
          onToggleStatus={handleToggleStatus}
        />)}

    </div>
  )
}

export default ActivosContent
