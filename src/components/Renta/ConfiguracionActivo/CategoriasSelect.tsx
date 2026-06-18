'use client'

import type { ChangeEvent } from 'react';
import React, { useState, useEffect, memo } from 'react'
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
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import CircularProgress from '@mui/material/CircularProgress'
import {
  getAllActivoCategoriaByEmpresaId,
  CreateActivosCategoria,
  ActivoCategoriaUpdate
} from '@/libs/RentaApi/CategoriasRequest'
import CategoriaTable from './TableRenta/CategoriasTable';
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

// Interfaz para los datos de la categoría
interface Categoria {
  id: number
  empresaId: number
  nombre: string
  estado: string
  descripcion: string
  avatar?: string
}

const ViewCategoriaDialog = ({
  open,
  onClose,
  categoria
}: {
  open: boolean
  onClose: () => void
  categoria: Categoria | null
}) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Detalles de la Categoría</DialogTitle>
      <DialogContent>
        {categoria ? (
          <Box>
            <Typography variant='body1' sx={{ mb: 1 }}>
              <strong>ID:</strong> {categoria.id}
            </Typography>
            <Typography variant='body1' sx={{ mb: 1 }}>
              <strong>Empresa ID:</strong> {categoria.empresaId}
            </Typography>
            <Typography variant='body1' sx={{ mb: 1 }}>
              <strong>Nombre:</strong> {categoria.nombre}
            </Typography>
            <Typography variant='body1' sx={{ mb: 1 }}>
              <strong>Estado:</strong> {categoria.estado}
            </Typography>
            <Typography variant='body1' sx={{ mb: 1 }}>
              <strong>Descripción:</strong> {categoria.descripcion || 'N/A'}
            </Typography>
          </Box>
        ) : (
          <Typography>No se encontraron detalles de la categoría.</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

// Componente memoizado para el formulario de creación
const CreateCategoriaDialog = memo(
  ({
    open,
    onClose,
    onSubmit,

    /*empresaId,*/
    error,
    isCreating
  }: {
    open: boolean
    onClose: () => void
    onSubmit: (nombre: string, descripcion: string) => Promise<void>
    empresaId: number
    error: string | null
    isCreating: boolean
  }) => {
    const [nombre, setNombre] = useState<string>('')
    const [descripcion, setDescripcion] = useState<string>('')

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
      const { name, value } = e.target

      if (name === 'nombre') setNombre(value)
      if (name === 'descripcion') setDescripcion(value)
    }

    const handleSubmit = () => {
      onSubmit(nombre, descripcion)
    }

    const handleClose = () => {
      setNombre('')
      setDescripcion('')
      onClose()
    }

    return (
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Crear Nueva Categoría</DialogTitle>
        <DialogContent>
          {error && (
            <Typography color='error' sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}
          <CustomTextField
            label='Nombre'
            name='nombre'
            value={nombre}
            onChange={handleInputChange}
            fullWidth
            sx={{ mt: 2 }}
            error={!nombre.trim() && !!error}
          />
          <CustomTextField
            label='Descripción'
            name='descripcion'
            value={descripcion}
            onChange={handleInputChange}
            fullWidth
            multiline
            rows={3}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={isCreating}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} variant='contained' color='primary' disabled={isCreating || !nombre.trim()}>
            {isCreating ? <CircularProgress size={24} /> : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>
    )
  }
)

// Componente memoizado para el formulario de edición
const EditCategoriaDialog = memo(
  ({
    open,
    onClose,
    onSubmit,
    categoria,
    error,
    isEditing
  }: {
    open: boolean
    onClose: () => void
    onSubmit: (categoria: Categoria) => Promise<void>
    categoria: Categoria | null
    error: string | null
    isEditing: boolean
  }) => {
    const [editData, setEditData] = useState<Categoria | null>(categoria)

    useEffect(() => {
      setEditData(categoria)
    }, [categoria])

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
      const { name, value } = e.target

      setEditData(prev => (prev ? { ...prev, [name]: value } : null))
    }

    const handleSubmit = () => {
      if (editData) onSubmit(editData)
    }

    const handleClose = () => {
      setEditData(null)
      onClose()
    }

    return (
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Editar Categoría</DialogTitle>
        <DialogContent>
          {error && (
            <Typography color='error' sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}
          {editData && (
            <>
              <CustomTextField
                label='Nombre'
                name='nombre'
                value={editData.nombre}
                onChange={handleInputChange}
                fullWidth
                sx={{ mt: 2 }}
                error={!editData.nombre.trim() && !!error}
              />
              <CustomTextField
                label='Descripción'
                name='descripcion'
                value={editData.descripcion}
                onChange={handleInputChange}
                fullWidth
                multiline
                rows={3}
                sx={{ mt: 2 }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={isEditing}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant='contained'
            color='primary'
            disabled={isEditing || !editData?.nombre.trim()}
          >
            {isEditing ? <CircularProgress size={24} /> : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    )
  }
)

const CategoriasPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [estadoFilter, setEstadoFilter] = useState<string>('Estado')
  const [rowsPerPage, setRowsPerPage] = useState<number>(10)
  const [openCreateDialog, setOpenCreateDialog] = useState<boolean>(false)
  const [openEditDialog, setOpenEditDialog] = useState<boolean>(false)
  const [editCategoria, setEditCategoria] = useState<Categoria | null>(null)
  const [openViewDialog, setOpenViewDialog] = useState<boolean>(false)
  const [viewCategoria, setViewCategoria] = useState<Categoria | null>(null)
  const [isCreating, setIsCreating] = useState<boolean>(false)
  const [isEditing, setIsEditing] = useState<boolean>(false)

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')
  const empresaId = valor.empresaId

  useEffect(() => {
    let isMounted = true

    const fetchCategorias = async () => {
      if (!empresaId) {
        setError('No se encontró el ID de la empresa.')

        return
      }

      try {
        setLoading(true)
        setError(null)
        const data: any[] = await getAllActivoCategoriaByEmpresaId(empresaId)

        const formattedData: Categoria[] = data.map((item: any) => ({
          id: item.id,
          empresaId: item.empresaId,
          nombre: item.nombre,
          estado: 'Activo',
          descripcion: item.description || item.descripcion || '',
          avatar: item.avatar || undefined
        }))

        if (isMounted) {
          setCategorias(formattedData)
          setLoading(false)
        }
      } catch (err) {
        console.error('Error al obtener categorías:', err)

        if (isMounted) {
          setError('Error al cargar los datos. Por favor, intenta de nuevo.')
          setCategorias([])
          setLoading(false)
        }
      }
    }

    fetchCategorias()

    return () => {
      isMounted = false
    }
  }, [empresaId])

  const handleDeleteSuccess = (deletedId: number) => {
    setCategorias(prevCategorias => prevCategorias.filter(categoria => categoria.id !== deletedId))
  }

  const handleCreateCategoria = (): void => {
    setOpenCreateDialog(true)
  }

  const handleCreateSubmit = async (nombre: string, descripcion: string): Promise<void> => {
    if (!nombre.trim()) {
      setError('El nombre es obligatorio.')

      return
    }

    setIsCreating(true)

    try {
      const response = await CreateActivosCategoria(empresaId, nombre, descripcion)

      const newCat: Categoria = {
        id: response.id,
        empresaId,
        nombre,
        estado: 'Activo',
        descripcion
      }

      setCategorias(prev => [...prev, newCat])
      setOpenCreateDialog(false)
      setError(null)
    } catch (err) {
      setError('No se pudo crear la categoría. Intenta de nuevo.')
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditCategoria = (categoria: Categoria): void => {
    setEditCategoria(categoria)
    setOpenEditDialog(true)
  }

  const handleViewCategoria = (categoria: Categoria): void => {
    setViewCategoria(categoria)
    setOpenViewDialog(true)
  }

  const handleEditSubmit = async (categoria: Categoria): Promise<void> => {
    if (!categoria.nombre.trim()) {
      setError('El nombre es obligatorio.')

      return
    }

    setIsEditing(true)

    try {
      await ActivoCategoriaUpdate(categoria.id, empresaId, categoria.nombre, categoria.descripcion, valor.usuarioid)
      setCategorias(prev =>
        prev.map(cat =>
          cat.id === categoria.id ? { ...cat, nombre: categoria.nombre, descripcion: categoria.descripcion } : cat
        )
      )
      setOpenEditDialog(false)
      setEditCategoria(null)
      setError(null)
    } catch (err) {
      setError(`No se pudo actualizar la categoría: ${String(err)}`)

    } finally {
      setIsEditing(false)
    }
  }

  const handleExport = (): void => {
    console.log('Exportando datos...')
  }

  const handleEstadoChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setEstadoFilter(event.target.value)
  }

  const filteredCategorias: Categoria[] =
    estadoFilter === 'Estado' ? categorias : categorias.filter(categoria => categoria.estado === estadoFilter)

  return (
    <div>
      <Box sx={{ mb: 4 }}>
        <Typography variant='h5' component='h1' sx={{ mb: 4 }}>
          Lista de Categorías
        </Typography>
        <Grid container spacing={2} alignItems='center' sx={{ mb: 4 }}>
          <Grid item xs={12} sm={3} md={2}>
            <CustomTextField
              select
              value={estadoFilter}
              onChange={handleEstadoChange}
              fullWidth
              sx={{ '& .MuiSelect-select': { py: 2 } }}
            >
              <MenuItem value='Estado'>Estado</MenuItem>
              <MenuItem value='Activo'>Activo</MenuItem>
              <MenuItem value='Inactivo'>Inactivo</MenuItem>
            </CustomTextField>
          </Grid>
        </Grid>
        <Grid container spacing={2} alignItems='center'>
          <Grid item>
            <CustomTextField
              select
              value={rowsPerPage.toString()}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setRowsPerPage(Number(e.target.value))}
              sx={{ width: 70 }}
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
              <MenuItem value='100'>100</MenuItem>
            </CustomTextField>
          </Grid>
          <Grid item xs>
            <CustomTextField
              placeholder='Buscar Categoría'
              value={searchTerm}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              sx={{ width: '100%', maxWidth: 300 }}
              InputProps={{
                endAdornment: (
                  <IconButton edge='end' size='small'>
                    <SearchIcon />
                  </IconButton>
                )
              }}
            />
          </Grid>
          <Grid item>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_CATEGORIA_RENTA}>
              <Button variant='outlined' startIcon={<FileDownloadIcon />} onClick={handleExport}>
                Exportar
              </Button>
            </AccionPermisoWrapper>
          </Grid>
          <Grid item>
            <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_CATEGORIA_RENTA}>
              <Button
                variant='contained'
                color='primary'
                startIcon={<AddIcon />}
                onClick={handleCreateCategoria}
                disabled={loading}
              >
                Crear Categoría
              </Button>
            </AccionPermisoWrapper>
          </Grid>
        </Grid>
      </Box>

      <CreateCategoriaDialog
        open={openCreateDialog}
        onClose={() => setOpenCreateDialog(false)}
        onSubmit={handleCreateSubmit}
        empresaId={empresaId}
        error={error}
        isCreating={isCreating}
      />

      <EditCategoriaDialog
        open={openEditDialog}
        onClose={() => setOpenEditDialog(false)}
        onSubmit={handleEditSubmit}
        categoria={editCategoria}
        error={error}
        isEditing={isEditing}
      />

      <ViewCategoriaDialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        categoria={viewCategoria}
      />

      <CategoriaTable
        data={filteredCategorias}
        searchTerm={searchTerm}
        rowsPerPage={rowsPerPage}
        loading={loading}
        error={error}
        onDeleteSuccess={handleDeleteSuccess}
        onEdit={handleEditCategoria}
        onView={handleViewCategoria}
      />
    </div>
  )
}

export default CategoriasPage
