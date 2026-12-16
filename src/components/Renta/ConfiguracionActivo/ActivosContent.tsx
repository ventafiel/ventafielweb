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

// import FileDownloadIcon from '@mui/icons-material/FileDownload'
import AddIcon from '@mui/icons-material/Add'
import Swal from 'sweetalert2'
import { useRouter } from 'next/navigation'
import { GetAllActivosByEmpresaId, DeleteActivosById, PutActivoUpdate, GetActivoById } from '@/libs/RentaApi/ActivosRequest'
import { getAllActivoCategoriaByEmpresaId } from '@/libs/RentaApi/CategoriasRequest'
import ActivosTable from './ActivosTable'
import EditarActivo from '../EditarActivo';
import type { Activo, Categoria } from '@/libs/Renta/RentaConfiguraciones';
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import { RentaApi } from '@/libs/ApiConfi'
import { DeleteImage, SaveImage } from '@/libs/Renta/Activo'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

interface ActivosContentProps {
  onCreateActivo: () => void
}

const normalizeImageUrl = (url: string): string => {
  if (!url || url.startsWith('http') || url.startsWith('data:')) return url

  const rentaBaseUrl = RentaApi.replace(/\/api\/?$/, '')

  return `${rentaBaseUrl}${url.startsWith('/') ? '' : '/'}${url}`
}

const getImageKey = (url: string): string => url.trim().replace(/\/$/, '').toLowerCase()

const isRemoteImageUrl = (url: string): boolean => url.startsWith('http://') || url.startsWith('https://')

// El backend puede devolver la imagen principal en imagenUrl y tambien en imagenes[].
// Se normaliza y deduplica para no mostrar la misma foto dos veces.
const getUniqueImageUrls = (urls: string[]): string[] => {
  const seenUrls = new Set<string>()

  return urls.filter(url => {
    const imageKey = getImageKey(url)

    if (!imageKey || seenUrls.has(imageKey)) return false

    seenUrls.add(imageKey)

    return true
  })
}

const getImageUrls = (item: any): string[] => {
  const imagenes =
    item.imagenesUrl ||
    item.ImagenesUrl ||
    item.imagenes ||
    item.Imagenes ||
    item.imagen ||
    item.Imagen ||
    item.images ||
    item.Images

  const imageList = Array.isArray(imagenes) ? imagenes : imagenes ? [imagenes] : []

  const urls = imageList
    .map((imagen: any) => (
      (typeof imagen === 'string' ? imagen : '') ||
      imagen?.url ||
      imagen?.Url ||
      imagen?.URL ||
      imagen?.imageUrl ||
      imagen?.ImageUrl ||
      imagen?.ruta ||
      imagen?.Ruta ||
      ''
    ))
    .filter(Boolean)
    .map(normalizeImageUrl)

  const fallbackUrl = normalizeImageUrl(
    item.imagenUrl ||
    item.ImagenUrl ||
    item.imageUrl ||
    item.ImageUrl ||
    item.urlImagen ||
    item.UrlImagen ||
    item.urlimagen ||
    item.avatar ||
    ''
  )

  return getUniqueImageUrls(fallbackUrl ? [fallbackUrl, ...urls] : urls)
}

const getPoliticaRenta = (item: any): string => {
  return String(item.PoliticaRenta || item.politicaRenta || item.politica_renta || '')
}

// Tipo de renta separado del estado legacy: H = horas, D = dias, DH = ambas.
// No se debe usar ModalidadRenta para esto porque ese campo aun controla Disponible/Inactivo.
const normalizeTipoRenta = (value: any): string => {
  const normalizedValue = String(value || '').trim().toUpperCase()

  if (normalizedValue === 'D') return 'D'
  if (normalizedValue === 'DH' || normalizedValue === 'HD') return 'DH'
  if (normalizedValue === 'H') return 'H'

  return 'H'
}

const getTipoRenta = (item: any): string => {
  return normalizeTipoRenta(
    item.ModalidadDeDisponibilidad ??
    item.modalidadDeDisponibilidad ??
    item.modalidad_de_disponibilidad ??
    item.disponibilidad_renta ??
    item.Disponibilidad_Renta ??
    item.disponibilidadRenta ??
    item.DisponibilidadRenta
  )
}

// Enviamos aliases temporales para cubrir las variantes usadas entre frontend, backend y DB.
// Cuando el backend estabilice un solo contrato, se puede dejar solo ModalidadDeDisponibilidad.
const getTipoRentaPayload = (tipoRenta: string) => ({
  modalidadDeDisponibilidad: tipoRenta,
  ModalidadDeDisponibilidad: tipoRenta,
  modalidad_de_disponibilidad: tipoRenta,
  disponibilidad_renta: tipoRenta,
  Disponibilidad_Renta: tipoRenta,
  disponibilidadRenta: tipoRenta,
  DisponibilidadRenta: tipoRenta
})

// Mapea el detalle/listado del API a la forma que usan la tabla y el formulario de editar/ver.
const mapActivo = (item: any): Activo => {
  const imageUrls = getImageUrls(item)
  const imagenUrl = imageUrls[0] || ''
  const precio = Number(item.precio || 0)
  const tipoRenta = getTipoRenta(item)

  return {
    id: item.id,
    numero: item.codigoSerial || item.referenciaPlaca || 'N/A',
    nombre: item.nombre || 'Sin nombre',
    categoria: item.categoriaName || item.categoria || 'Sin categoria',
    precio: `$${precio.toLocaleString()}`,
    estado: item.modalidadRenta === 'Disponible' ? 'Activo' : 'Inactivo',
    descripcion: item.descripcion || 'Sin descripcion',
    avatar: imagenUrl || undefined,
    codigoSerial: item.codigoSerial || '',
    referenciaPlaca: item.referenciaPlaca || '',

    // El formulario usa modalidadRenta para mostrar H/D/DH, pero el estado real legacy se guarda aparte.
    modalidadRenta: tipoRenta,
    modalidadDeDisponibilidad: tipoRenta,
    modalidadEstado: item.modalidadRenta || item.ModalidadRenta || '',
    minimoRenta: Number(item.minimoRenta || 0),
    categoriaActivoId: Number(item.categoriaActivoId || item.categoriaId || item.activoCategoriaId || 0),
    imagenUrl,
    imageUrls,
    montoDeposito: Number(item.MontoDeposito ?? item.montoDeposito ?? item.monto_deposito ?? 0),
    politicas: getPoliticaRenta(item),
    inStock: Boolean(item.inStock)
  }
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

  const uploadImageFile = async (file: File): Promise<string | null> => {
    const formulario = new FormData()

    formulario.append('file', file)

    const response = await fetch(imageUploadRoutes.Empresa, {
      body: formulario,
      method: 'POST'
    })

    if (!response.ok) return null

    const result = await response.json()

    return result?.url || null
  }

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

      const formattedActivos: Activo[] = data.map(mapActivo)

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
      console.error('No se pudo eliminar el activo:', err)
      setError(null)

      await Swal.fire({
        icon: 'info',
        title: 'Este activo no se puede eliminar',
        text: 'El activo tiene rentas o información relacionada. Para conservar el historial, puedes desactivarlo desde el menú de opciones.',
        confirmButtonText: 'Entendido',
        heightAuto: false
      })
    }
  }

  const handleEditActivo = async (activo: Activo) => {
    try {
      setViewLoading(true)
      setViewError(null)

      // Se consulta el detalle para cargar campos que no vienen completos en el listado.
      const data = await GetActivoById(activo.id)

      setSelectedActivo(mapActivo(data))
      setOpenEditDialog(true)
    } catch (err) {
      setSelectedActivo(activo)
      setOpenEditDialog(true)
      setViewError('No se pudo cargar el detalle del activo.')
    } finally {
      setViewLoading(false)
    }
  }

  const handleToggleStatus = async (activo: Activo) => {
    setSelectedActivo(activo)

    const modalidadRenta = activo.estado === 'Activo' ? 'H' : 'Disponible'

    // Al activar/desactivar se conserva H/D/DH en ModalidadDeDisponibilidad.
    const tipoRenta = normalizeTipoRenta(activo.modalidadDeDisponibilidad || activo.modalidadRenta)

    try {
      const isActivating = modalidadRenta === 'Disponible'

      let updateParams

      if (isActivating) {
        const activoDetalle = mapActivo(await GetActivoById(activo.id))

        const categoriaByName = categorias.find(
          categoria => categoria.nombre?.trim().toLowerCase() === activoDetalle.categoria.trim().toLowerCase()
        )

        const minimoRenta = Number(activoDetalle.minimoRenta || 0)

        updateParams = {
          id: activoDetalle.id,
          empresaId: empresaId,
          nombre: activoDetalle.nombre,
          codigoSerial: activoDetalle.codigoSerial || activoDetalle.numero,
          referenciaPlaca: activoDetalle.referenciaPlaca || '',
          descripcion: activoDetalle.descripcion,
          precio: Number(activoDetalle.precio?.replace('$', '').replace(/,/g, '')) || 0,
          modalidadRenta: modalidadRenta,
          ModalidadRenta: modalidadRenta,
          ...getTipoRentaPayload(tipoRenta),
          minimoRenta: minimoRenta > 0 ? minimoRenta : 1,
          categoriaActivoId: categoriaByName?.id || activoDetalle.categoriaActivoId || 0,
          categoriaName: categoriaByName?.nombre || activoDetalle.categoria,
          imagenUrl: activoDetalle.imagenUrl || activoDetalle.avatar || '',
          MontoDeposito: activoDetalle.montoDeposito || 0,
          PoliticaRenta: activoDetalle.politicas || '',
        }
      } else {
        updateParams = {
          id: activo.id,
          empresaId: empresaId,
          nombre: activo.nombre,
          codigoSerial: activo.numero,
          referenciaPlaca: '',
          descripcion: activo.descripcion,
          precio: Number(activo.precio?.replace('$', '').replace(/,/g, '')) || 0,
          modalidadRenta: modalidadRenta,
          ModalidadRenta: modalidadRenta,
          ...getTipoRentaPayload(tipoRenta),
          minimoRenta: 0,
          categoriaActivoId: 2,
          categoriaName: activo.categoria,
          imagenUrl: activo.avatar || '',
          MontoDeposito: activo.montoDeposito || 0,
          PoliticaRenta: activo.politicas || '',
        }
      }

      await PutActivoUpdate({ ...updateParams, usuarioid: valor.usuarioid })
      const refreshedActivo = mapActivo(await GetActivoById(activo.id))

      const updatedActivo: Activo = {
        ...refreshedActivo,
      }

      setActivos((prev) =>
        prev.map((a) => (a.id === updatedActivo.id ? updatedActivo : a))
      )
      await fetchActivos()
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

      setSelectedActivo(mapActivo(data));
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
      const uploadedImageUrls = (await Promise.all(
        (params.imageFiles || []).map((file: File) => uploadImageFile(file))
      ))

      const failedUpload = uploadedImageUrls.some(url => !url)

      if (failedUpload) {
        throw new Error('No se pudieron subir todas las imágenes del activo.')
      }

      const existingImageUrls = (params.imageUrls || []).filter((url: string) => isRemoteImageUrl(url))
      const originalImageUrls = selectedActivo?.imageUrls || []

      const removedImageUrls = originalImageUrls.filter(
        url => !existingImageUrls.some((currentUrl: string) => getImageKey(currentUrl) === getImageKey(url))
      )

      const allImageUrls = getUniqueImageUrls([
        ...existingImageUrls,
        ...uploadedImageUrls.filter((url): url is string => Boolean(url))
      ])

      const finalImageUrl = allImageUrls[0] || ''
      const originalMainImageUrl = selectedActivo?.imagenUrl || selectedActivo?.avatar || ''
      const mainImageChanged = getImageKey(finalImageUrl) !== getImageKey(originalMainImageUrl)

      // Editar la modalidad no debe cambiar el estado legacy Disponible/Inactivo.
      const modalidadEstado = selectedActivo?.modalidadEstado || (selectedActivo?.estado === 'Activo' ? 'Disponible' : 'H')
      const tipoRenta = normalizeTipoRenta(params.modalidadRenta)

      const updateParams = {
        id: params.id,
        empresaId: empresaId,
        nombre: params.nombre,
        codigoSerial: params.codigoSerial,
        referenciaPlaca: params.referenciaPlaca,
        descripcion: params.descripcion,
        precio: params.precio,
        modalidadRenta: modalidadEstado,
        ModalidadRenta: modalidadEstado,
        ...getTipoRentaPayload(tipoRenta),
        minimoRenta: params.minimoRenta,
        categoriaActivoId: params.categoriaActivoId,
        categoriaName: params.categoriaName,
        ...(mainImageChanged ? { imagenUrl: finalImageUrl } : {}),
        impuestos: false,
        inStock: Boolean(params.inStock),
        MontoDeposito: params.montoDeposito,
        PoliticaRenta: params.politicas,
      }

      await PutActivoUpdate({ ...updateParams, usuarioid: valor.usuarioid })
      await Promise.all(
        removedImageUrls.map(imageUrl => DeleteImage({ activoId: params.id, imageUrl }))
      )
      await Promise.all(
        uploadedImageUrls
          .filter((url): url is string => Boolean(url))
          .filter(url => getImageKey(url) !== getImageKey(finalImageUrl))
          .map(url => SaveImage({ activoId: params.id, imageUrl: url }))
      )

      const updatedActivo: Activo = {
        id: params.id,
        numero: params.codigoSerial || params.referenciaPlaca || 'N/A',
        nombre: params.nombre,
        categoria: params.categoriaName,
        precio: `$${params.precio.toLocaleString()}`,
        estado: modalidadEstado === 'Disponible' ? 'Activo' : 'Inactivo',
        descripcion: params.descripcion,
        avatar: finalImageUrl || undefined,
        imagenUrl: finalImageUrl,
        imageUrls: allImageUrls,
        modalidadRenta: tipoRenta,
        modalidadDeDisponibilidad: tipoRenta,
        modalidadEstado,
        montoDeposito: params.montoDeposito,
        politicas: params.politicas,
      }

      setActivos((prev) => prev.map((activo) => (activo.id === updatedActivo.id ? updatedActivo : activo)))
      setOpenEditDialog(false)
      setError(null)

      // Confirma al usuario que la edición y los cambios de imágenes finalizaron correctamente.
      await Swal.fire({
        icon: 'success',
        title: 'Activo editado exitosamente',
        text: 'Los cambios del activo se guardaron correctamente.',
        confirmButtonText: 'Aceptar',
        heightAuto: false
      })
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
                sx={{ width: '100%', maxWidth: 300 }}
                InputProps={{ endAdornment: <IconButton edge="end" size="small"><SearchIcon /></IconButton> }}
              />
            </Grid>

            <Grid item xs={12} sm="auto" sx={{ ml: { sm: 'auto' } }}>
              <CustomTextField select value={rowsPerPage.toString()} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRowsPerPage(Number(e.target.value))} sx={{ width: 70 }}>
                <MenuItem value="10">10</MenuItem>
                <MenuItem value="25">25</MenuItem>
                <MenuItem value="50">50</MenuItem>
                <MenuItem value="100">100</MenuItem>
              </CustomTextField>
            </Grid>

            {/* <Grid item> */}
              {/* <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ACTIVO_RENTA}> */}
                {/* <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleExport}>Exportar</Button> */}
              {/* </AccionPermisoWrapper> */}
            {/* </Grid> */}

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
