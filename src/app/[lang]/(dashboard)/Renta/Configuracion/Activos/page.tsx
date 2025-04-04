'use client'

import React, { useState, useEffect } from 'react'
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
import ActivosTable from '../../components/ActivosTable'
import { GetAllActivosByEmpresaId, PostCreateActivos, DeleteActivosById, PutActivoUpdate, GetActivoById } from '@/libs/RentaApi/ActivosRequest'
import { getAllActivoCategoriaByEmpresaId } from '@/libs/RentaApi/CategoriasRequest'


// Tipos
export interface RentaActivos {
  id: number
  empresaId: number
  nombre: string
  codigoSerial: string
  referenciaPlaca: string
  descripcion: string
  precio: number
  modalidadRenta: string
  minimoRenta: number
  categoriaActivoId: number
  categoriaName: string
  imagen: {
    id: number
    empresaId: number
    activoId: number
    url: string
  }
}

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

interface Categoria {
  id: number
  empresaId: number
  nombre: string
  estado: string
  descripcion: string
  avatar?: string
}

// Diálogo para Crear Activo
const CreateActivoDialog = ({
  open,
  onClose,
  onSubmit,
  error,
  isCreating,
  categorias,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (params: any) => Promise<void>
  error: string | null
  isCreating: boolean
  categorias: Categoria[]
}) => {
  const [formData, setFormData] = useState({
    nombre: '',
    codigoSerial: '',
    referenciaPlaca: '',
    descripcion: '',
    precio: 0,
    modalidadRenta: 'Disponible',
    minimoRenta: 0,
    categoriaActivoId: 0,
    categoriaName: '',
    imagenUrl: '',
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === 'categoriaActivoId') {
      const selectedCategoria = categorias.find((cat) => cat.id === Number(value))

      setFormData((prev) => ({
        ...prev,
        categoriaActivoId: Number(value),
        categoriaName: selectedCategoria ? selectedCategoria.nombre : '',
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: name === 'precio' || name === 'minimoRenta' ? Number(value) : value,
      }))
    }
  }

  const handleSubmit = () => {
    onSubmit(formData)
  }

  const handleClose = () => {
    setFormData({
      nombre: '',
      codigoSerial: '',
      referenciaPlaca: '',
      descripcion: '',
      precio: 0,
      modalidadRenta: 'Disponible',
      minimoRenta: 0,
      categoriaActivoId: 0,
      categoriaName: '',
      imagenUrl: '',
    })
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>Crear Nuevo Activo</DialogTitle>
      <DialogContent>
        {error && (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}
        <CustomTextField
          label="Nombre"
          name="nombre"
          value={formData.nombre}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
          required
        />
        <CustomTextField
          label="Código Serial"
          name="codigoSerial"
          value={formData.codigoSerial}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
        <CustomTextField
          label="Referencia Placa"
          name="referenciaPlaca"
          value={formData.referenciaPlaca}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
        <CustomTextField
          label="Descripción"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleInputChange}
          fullWidth
          multiline
          rows={3}
          sx={{ mt: 2 }}
        />
        <CustomTextField
          label="Precio"
          name="precio"
          type="number"
          value={formData.precio}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
          required
        />
        <CustomTextField
          select
          label="Modalidad Renta"
          name="modalidadRenta"
          value={formData.modalidadRenta}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        >
          <MenuItem value="Disponible">Disponible</MenuItem>
          <MenuItem value="No Disponible">No Disponible</MenuItem>
        </CustomTextField>
        <CustomTextField
          label="Mínimo Renta"
          name="minimoRenta"
          type="number"
          value={formData.minimoRenta}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
        <CustomTextField
          select
          label="Categoría"
          name="categoriaActivoId"
          value={formData.categoriaActivoId || ''}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
          required
        >
          <MenuItem value={0} disabled>
            Selecciona una categoría
          </MenuItem>
          {categorias.map((categoria) => (
            <MenuItem key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </MenuItem>
          ))}
        </CustomTextField>
        <CustomTextField
          label="URL Imagen"
          name="imagenUrl"
          value={formData.imagenUrl}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isCreating}>
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={isCreating || !formData.nombre || !formData.precio || formData.categoriaActivoId === 0}
        >
          {isCreating ? <CircularProgress size={24} /> : 'Crear'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

// Diálogo para Editar Activo
const EditActivoDialog = ({
  open,
  onClose,
  onSubmit,
  error,
  isEditing,
  categorias,
  activo,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (params: any) => Promise<void>
  error: string | null
  isEditing: boolean
  categorias: Categoria[]
  activo: Activo | null
}) => {
  const [formData, setFormData] = useState({
    id: activo?.id || 0,
    nombre: activo?.nombre || '',
    codigoSerial: activo?.numero || '',
    referenciaPlaca: '',
    descripcion: activo?.descripcion || '',
    precio: Number(activo?.precio.replace('$', '').replace(/,/g, '')) || 0,
    modalidadRenta: activo?.estado === 'Activo' ? 'Disponible' : 'No Disponible',
    minimoRenta: 0,
    categoriaActivoId: 0,
    categoriaName: activo?.categoria || '',
    imagenUrl: activo?.avatar || '',
  })

  useEffect(() => {
    if (activo) {
      setFormData({
        id: activo.id,
        nombre: activo.nombre,
        codigoSerial: activo.numero,
        referenciaPlaca: '',
        descripcion: activo.descripcion || '',
        precio: Number(activo.precio.replace('$', '').replace(/,/g, '')) || 0,
        modalidadRenta: activo.estado === 'Activo' ? 'Disponible' : 'No Disponible',
        minimoRenta: 0,
        categoriaActivoId: 0,
        categoriaName: activo.categoria || '',
        imagenUrl: activo.avatar || '',
      })
    }
  }, [activo])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === 'categoriaActivoId') {
      const selectedCategoria = categorias.find((cat) => cat.id === Number(value))

      setFormData((prev) => ({
        ...prev,
        categoriaActivoId: Number(value),
        categoriaName: selectedCategoria ? selectedCategoria.nombre : '',
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: name === 'precio' || name === 'minimoRenta' ? Number(value) : value,
      }))
    }
  }

  const handleSubmit = () => {
    onSubmit(formData)
  }

  const handleClose = () => {
    setFormData({
      id: 0,
      nombre: '',
      codigoSerial: '',
      referenciaPlaca: '',
      descripcion: '',
      precio: 0,
      modalidadRenta: 'Disponible',
      minimoRenta: 0,
      categoriaActivoId: 0,
      categoriaName: '',
      imagenUrl: '',
    })
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>Editar Activo</DialogTitle>
      <DialogContent>
        {error && (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}
        <CustomTextField
          label="Nombre"
          name="nombre"
          value={formData.nombre}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
          required
        />
        <CustomTextField
          label="Código Serial"
          name="codigoSerial"
          value={formData.codigoSerial}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
        <CustomTextField
          label="Referencia Placa"
          name="referenciaPlaca"
          value={formData.referenciaPlaca}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
        <CustomTextField
          label="Descripción"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleInputChange}
          fullWidth
          multiline
          rows={3}
          sx={{ mt: 2 }}
        />
        <CustomTextField
          label="Precio"
          name="precio"
          type="number"
          value={formData.precio}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
          required
        />
        <CustomTextField
          select
          label="Modalidad Renta"
          name="modalidadRenta"
          value={formData.modalidadRenta}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        >
          <MenuItem value="Disponible">Disponible</MenuItem>
          <MenuItem value="No Disponible">No Disponible</MenuItem>
        </CustomTextField>
        <CustomTextField
          label="Mínimo Renta"
          name="minimoRenta"
          type="number"
          value={formData.minimoRenta}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
        <CustomTextField
          select
          label="Categoría"
          name="categoriaActivoId"
          value={formData.categoriaActivoId || ''}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
          required
        >
          <MenuItem value={0} disabled>
            Selecciona una categoría
          </MenuItem>
          {categorias.map((categoria) => (
            <MenuItem key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </MenuItem>
          ))}
        </CustomTextField>
        <CustomTextField
          label="URL Imagen"
          name="imagenUrl"
          value={formData.imagenUrl}
          onChange={handleInputChange}
          fullWidth
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isEditing}>
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={isEditing || !formData.nombre || !formData.precio || formData.categoriaActivoId === 0}
        >
          {isEditing ? <CircularProgress size={24} /> : 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

// Diálogo para Ver Detalles del Activo
const ViewActivoDialog = ({
  open,
  onClose,
  activoDetails,
  loading,
  error,
}: {
  open: boolean
  onClose: () => void
  activoDetails: RentaActivos | null
  loading: boolean
  error: string | null
}) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Detalles del Activo</DialogTitle>
      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error" sx={{ mb: 2 }}>
            {error}
          </Typography>
        ) : activoDetails ? (
          <Box>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>ID:</strong> {activoDetails.id}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Empresa ID:</strong> {activoDetails.empresaId}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Nombre:</strong> {activoDetails.nombre}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Código Serial:</strong> {activoDetails.codigoSerial || 'N/A'}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Referencia Placa:</strong> {activoDetails.referenciaPlaca || 'N/A'}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Descripción:</strong> {activoDetails.descripcion || 'N/A'}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Precio:</strong> ${activoDetails.precio.toLocaleString()}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Modalidad Renta:</strong> {activoDetails.modalidadRenta}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Mínimo Renta:</strong> {activoDetails.minimoRenta}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Categoría ID:</strong> {activoDetails.categoriaActivoId}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Nombre Categoría:</strong> {activoDetails.categoriaName}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Imagen:</strong> {activoDetails.imagen?.url ? (
                <a href={activoDetails.imagen.url} target="_blank" rel="noopener noreferrer">
                  {activoDetails.imagen.url}
                </a>
              ) : 'N/A'}
            </Typography>
          </Box>
        ) : (
          <Typography>No se encontraron detalles del activo.</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

const ActivoPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [totalActivos, setTotalActivos] = useState(0)
  const [activos, setActivos] = useState<Activo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [estadoFilter, setEstadoFilter] = useState('Todos')
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [openCreateDialog, setOpenCreateDialog] = useState(false)
  const [openEditDialog, setOpenEditDialog] = useState(false)
  const [openViewDialog, setOpenViewDialog] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isViewing, setIsViewing] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [editError, setEditError] = useState<string | null>(null)
  const [viewError, setViewError] = useState<string | null>(null)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [selectedActivo, setSelectedActivo] = useState<Activo | null>(null)
  const [activoDetails, setActivoDetails] = useState<RentaActivos | null>(null)

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')
  const empresaId = valor.empresaId

  const fetchActivos = async () => {
    if (!empresaId) {
      setError('No se encontró el ID de la empresa.')
      setLoading(false)
      
      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await GetAllActivosByEmpresaId(empresaId)

      const formattedActivos: Activo[] = data.map((item: RentaActivos) => ({
        id: item.id,
        numero: item.codigoSerial || item.referenciaPlaca || 'N/A',
        nombre: item.nombre,
        categoria: item.categoriaName,
        precio: `$${item.precio.toLocaleString()}`,
        estado: item.modalidadRenta === 'Disponible' ? 'Activo' : 'Inactivo',
        descripcion: item.descripcion,
        avatar: item.imagen?.url || undefined,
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
  }

  const fetchCategorias = async () => {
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
  }

  const fetchActivoDetails = async (id: number) => {
    try {
      setIsViewing(true)
      setViewError(null)
      const data = await GetActivoById(id)
      setActivoDetails(data)
      setOpenViewDialog(true)
    } catch (err) {
      setViewError(`No se pudo cargar los detalles del activo: ${err.message}`)
    } finally {
      setIsViewing(false)
    }
  }

  const handleDeleteActivo = async (id: number) => {
    try {
      await DeleteActivosById(id)
      setActivos((prev) => prev.filter((activo) => activo.id !== id))
      setTotalActivos((prev) => prev - 1)
    } catch (err) {
      setError(`No se pudo eliminar el activo: ${err.message}`)
    }
  }

  const handleEditActivo = (activo: Activo) => {
    setSelectedActivo(activo)
    setOpenEditDialog(true)
  }

  const handleViewActivo = (id: number) => {
    fetchActivoDetails(id)
  }

  const handleEditSubmit = async (params: any) => {
    if (!empresaId) {
      setEditError('No se encontró el ID de la empresa.')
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

      await PutActivoUpdate(updateParams)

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

      setActivos((prev) =>
        prev.map((activo) => (activo.id === updatedActivo.id ? updatedActivo : activo))
      )
      setOpenEditDialog(false)
      setEditError(null)
    } catch (err) {
      setEditError(`No se pudo actualizar el activo: ${err.message}`)
    } finally {
      setIsEditing(false)
    }
  }

  useEffect(() => {
    fetchActivos()
    fetchCategorias()
  }, [empresaId])

  const handleExport = () => {
    const headers = ['NUMERO', 'NOMBRE', 'CATEGORIA', 'PRECIO', 'ESTADO', 'DESCRIPCION']

    const csvContent = [
      headers.join(','),
      ...activos.map((row) =>
        [row.numero, row.nombre, row.categoria, row.precio, row.estado, row.descripcion].join(',')
      ),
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
    setOpenCreateDialog(true)
  }

  const handleCreateSubmit = async (params: any) => {
    if (!empresaId) {
      setCreateError('No se encontró el ID de la empresa.')
      return
    }

    setIsCreating(true)

    try {
      const createParams = {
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

      const response = await PostCreateActivos(createParams)

      const newActivo: Activo = {
        id: response.id,
        numero: params.codigoSerial || params.referenciaPlaca || 'N/A',
        nombre: params.nombre,
        categoria: params.categoriaName,
        precio: `$${params.precio.toLocaleString()}`,
        estado: params.modalidadRenta === 'Disponible' ? 'Activo' : 'Inactivo',
        descripcion: params.descripcion,
        avatar: params.imagenUrl || undefined,
      }

      setActivos((prev) => [...prev, newActivo])
      setTotalActivos((prev) => prev + 1)
      setOpenCreateDialog(false)
      setCreateError(null)
    } catch (err) {
      setCreateError(`No se pudo crear el activo: ${err.message}`)
    } finally {
      setIsCreating(false)
    }
  }

  const handleEstadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEstadoFilter(event.target.value)
  }

  const filteredActivos =
    estadoFilter === 'Todos' ? activos : activos.filter((activo) => activo.estado === estadoFilter)

  return (
    <div>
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
              value={rowsPerPage.toString()}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRowsPerPage(Number(e.target.value))}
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
              placeholder="Buscar Activo"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ width: '100%', maxWidth: 300 }}
              InputProps={{
                endAdornment: (
                  <IconButton edge="end" size="small">
                    <SearchIcon />
                  </IconButton>
                ),
              }}
            />
          </Grid>

          <Grid item>
            <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleExport}>
              Exportar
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

      <CreateActivoDialog
        open={openCreateDialog}
        onClose={() => setOpenCreateDialog(false)}
        onSubmit={handleCreateSubmit}
        error={createError}
        isCreating={isCreating}
        categorias={categorias}
      />

      <EditActivoDialog
        open={openEditDialog}
        onClose={() => setOpenEditDialog(false)}
        onSubmit={handleEditSubmit}
        error={editError}
        isEditing={isEditing}
        categorias={categorias}
        activo={selectedActivo}
      />

      <ViewActivoDialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        activoDetails={activoDetails}
        loading={isViewing}
        error={viewError}
      />

      <ActivosTable
        data={filteredActivos}
        searchTerm={searchTerm}
        loading={loading}
        error={error}
        onDelete={handleDeleteActivo}
        onEdit={handleEditActivo}
        onView={handleViewActivo}
      />
    </div>
  )
}

export default ActivoPage
