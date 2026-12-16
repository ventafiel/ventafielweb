'use client'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Avatar,
  CircularProgress,
  Box,
  Typography,
  styled,
  Button,
  TextField
} from '@mui/material'
import React, { useState, useEffect, useMemo } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import OptionMenu from '@/@core/components/option-menu'
import { GetEmpresasTiendaByMarketplace, UpdateEmpresaTienda, ToggleEmpresaTiendaStatus, DeleteEmpresaTienda } from '@/libs/CRMApi/AppsRequests'
import Swal from 'sweetalert2'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'


const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}))

type Tienda = {
  id?: number
  empresaid?: number
  nombre?: string
  photoNegocio?: string
  photoApp?: string
  clientName?: string
  appName?: string
  empresaUserEmail?: string
  empresaIdMarketplace?: number
  cliente_tiendaID?: number
  activo?: boolean
}

type Props = {
  open: boolean
  handleClose: () => void
  marketplaceId?: number
  marketplaceName?: string
}

const ViewStoresDialog = ({ open, handleClose, marketplaceId, marketplaceName }: Props) => {
  const [tiendas, setTiendas] = useState<Tienda[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedTienda, setSelectedTienda] = useState<Tienda | null>(null)
  const [editNombre, setEditNombre] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [isSaving, setIsSaving] = useState(false)

  // Configurar z-index alto para SweetAlert2
  useEffect(() => {
    const styleId = 'swal2-high-zindex'

    if (!document.getElementById(styleId)) {
      const style = document.createElement('style')

      style.id = styleId
      style.innerHTML = '.swal2-container { z-index: 10000 !important; }'
      document.head.appendChild(style)
    }
  }, [])

  const loadTiendas = async () => {
    if (!marketplaceId) return

    setIsLoading(true)

    try {
      const response = await GetEmpresasTiendaByMarketplace({ empresaIdMarketplace: marketplaceId })

      setTiendas(response)
    } catch (error) {
      console.error('Error loading tiendas:', error)
      setTiendas([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (open && marketplaceId) {
      loadTiendas()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, marketplaceId])

  // Filtrar y paginar tiendas
  const filteredTiendas = useMemo(() => {
    const searchLower = searchTerm.toLowerCase().trim()

    return tiendas
      .filter(tienda => {
        if (!searchLower) return true

        const nameMatch = tienda.nombre?.toLowerCase().includes(searchLower)
        const appNameMatch = tienda.appName?.toLowerCase().includes(searchLower)
        const emailMatch = tienda.empresaUserEmail?.toLowerCase().includes(searchLower)
        const empresaIdMatch = String(tienda.cliente_tiendaID ?? tienda.empresaid ?? '').includes(searchLower)

        return nameMatch || appNameMatch || emailMatch || empresaIdMatch
      })
      .sort((a, b) =>
        (a.appName || a.nombre || '').localeCompare(b.appName || b.nombre || '', 'es', {
          sensitivity: 'base'
        })
      )
  }, [tiendas, searchTerm])

  const paginatedTiendas = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage
    const endIndex = startIndex + rowsPerPage

    return filteredTiendas.slice(startIndex, endIndex)
  }, [filteredTiendas, currentPage, rowsPerPage])

  const totalPages = Math.ceil(filteredTiendas.length / rowsPerPage)

  const handleEditClick = (tienda: Tienda) => {
    setSelectedTienda(tienda)
    setEditNombre(tienda.nombre || tienda.appName || '')
    setImagePreview(tienda.photoNegocio || '')
    setImageFile(null)
    setEditDialogOpen(true)
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {
      setImageFile(file)
      const reader = new FileReader()

      reader.onload = () => setImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const uploadFile = async (file: File) => {
    const formData = new FormData()

    formData.append('file', file)

    const response = await fetch(imageUploadRoutes.Empresa, {
      method: 'POST',
      body: formData
    })

    const result = await response.json()

    return result?.url || result
  }

  const handleSaveEdit = async () => {
    if (!selectedTienda) return

    setIsSaving(true)

    try {
      let photoUrl = selectedTienda.photoNegocio || ''

      // Si hay una nueva imagen, subirla
      if (imageFile) {
        photoUrl = await uploadFile(imageFile)
      }

      await UpdateEmpresaTienda({
        id: selectedTienda.id,
        EmpresaIdMarketplace: selectedTienda.empresaIdMarketplace || marketplaceId,
        Cliente_tiendaID: selectedTienda.cliente_tiendaID || selectedTienda.empresaid,
        Nombre: editNombre,
        photoNegocio: photoUrl
      })

      // Recargar la lista
      await loadTiendas()
      setEditDialogOpen(false)
      setSelectedTienda(null)
      setImageFile(null)
      setImagePreview('')
    } catch (error) {
      console.error('Error updating tienda:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleActivo = async (tienda: Tienda) => {
    if (!tienda.id) return

    try {
      await ToggleEmpresaTiendaStatus({
        id: tienda.id,
        activo: !tienda.activo
      })

      // Recargar la lista después de activar/desactivar
      await loadTiendas()
    } catch (error) {
      console.error('Error toggling tienda status:', error)
    }
  }

  const handleDeleteClick = async (tienda: Tienda) => {
    if (!tienda.id) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se encontró el ID de la tienda',
        backdrop: true,
        allowOutsideClick: true,
        heightAuto: false
      })

      return
    }

    // Confirmar eliminación
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Deseas eliminar la tienda "${tienda.nombre || tienda.appName || 'Sin nombre'}"? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      backdrop: true,
      allowOutsideClick: true,
      heightAuto: false
    })

    if (result.isConfirmed) {
      try {
        await DeleteEmpresaTienda(tienda.id)

        Swal.fire({
          icon: 'success',
          title: 'Eliminada',
          text: 'La tienda ha sido eliminada exitosamente',
          timer: 2000,
          showConfirmButton: false,
          backdrop: true,
          allowOutsideClick: true,
          heightAuto: false
        })

        await loadTiendas()
      } catch (error: any) {
        console.error('Error deleting tienda:', error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message || 'No se pudo eliminar la tienda',
          backdrop: true,
          allowOutsideClick: true,
          heightAuto: false
        })
      }
    }
  }

  return (
    <>
      <BootstrapDialog
        onClose={handleClose}
        aria-labelledby="view-stores-dialog-title"
        open={open}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          className: 'rounded-md shadow-[0px_3px_12px_0px_rgba(47,43,61,0.14)]'
        }}
      >
        <div className="w-full bg-white rounded-md inline-flex flex-col">
          {/* Header */}
          <div className="self-stretch p-6 border-b border-gray-200 flex flex-col gap-4">
            <div className="self-stretch flex justify-between items-center">
              <div className="text-lg font-medium leading-7">
                Tiendas {marketplaceName && `- ${marketplaceName}`}
              </div>
              <IconButton
                aria-label="close"
                onClick={handleClose}
                size="small"
              >
                <CloseIcon />
              </IconButton>
            </div>
          </div>

          {/* Filters */}
          <div className="p-6 border-b border-gray-200 inline-flex justify-between items-center">
            <div className="flex items-center gap-6">
              <select
                className="h-9 px-3.5 py-1.5 rounded-md border border-gray-300 text-base"
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value))
                  setCurrentPage(1)
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="text"
                placeholder="Buscar"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-64 h-9 px-3.5 py-1.5 rounded-md border border-gray-300 text-base placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="flex justify-center p-6">
              <CircularProgress />
            </div>
          ) : filteredTiendas.length === 0 ? (
            <div className="p-6 text-center">
              <Typography variant="body2" color="text.secondary">
                {searchTerm ? 'No se encontraron tiendas con ese criterio de búsqueda' : 'No hay tiendas asociadas a este marketplace'}
              </Typography>
            </div>
          ) : (
            <>
              {/* Table Header */}
              <div className="self-stretch border-b border-gray-200 inline-flex">
                <div className="w-28 pl-5 pr-4 py-4 bg-gray-50 flex items-center">
                  <div className="flex-1 text-xs font-medium uppercase tracking-tight">ACTION</div>
                  <div className="w-0.5 h-3.5 bg-gray-200" />
                </div>
                <div className="w-72 pl-5 pr-4 py-4 bg-gray-50 flex items-center">
                  <div className="flex-1 text-xs font-medium uppercase tracking-tight">TIENDA</div>
                  <div className="w-0.5 h-3.5 bg-gray-200" />
                </div>
                <div className="w-40 pl-5 pr-4 py-4 bg-gray-50 flex items-center">
                  <div className="flex-1 text-xs font-medium uppercase tracking-tight">EMPRESA ID</div>
                  <div className="w-0.5 h-3.5 bg-gray-200" />
                </div>
                <div className="w-40 pl-5 pr-4 py-4 bg-gray-50 flex items-center">
                  <div className="flex-1 text-xs font-medium uppercase tracking-tight">ESTADO</div>
                  <div className="w-0.5 h-3.5 bg-gray-200" />
                </div>
              </div>

              {/* Table Body */}
              {paginatedTiendas.map((tienda, index) => (
                <div key={tienda.id || index} className="self-stretch border-b border-gray-200 inline-flex items-center">
                  {/* Actions Column */}
                  <div className="w-28 self-stretch px-4 py-3 flex items-center">
                    <OptionMenu
                      iconClassName='text-[22px] text-textSecondary'
                      options={[
                        {
                          text: tienda.activo ? 'Desactivar' : 'Activar',
                          icon: tienda.activo ? 'tabler-toggle-right text-[22px]' : 'tabler-toggle-left text-[22px]',
                          menuItemProps: {
                            className: 'flex items-center gap-2 text-textSecondary',
                            onClick: () => handleToggleActivo(tienda)
                          }
                        },
                        {
                          text: 'Editar',
                          icon: 'tabler-edit text-[22px]',
                          menuItemProps: {
                            className: 'flex items-center gap-2 text-textSecondary',
                            onClick: () => handleEditClick(tienda)
                          }
                        },
                        {
                          text: 'Eliminar tienda',
                          icon: 'tabler-trash text-[22px]',
                          menuItemProps: {
                            className: 'flex items-center gap-2 text-textSecondary',
                            onClick: () => handleDeleteClick(tienda)
                          }
                        }
                      ]}
                    />
                  </div>

                  {/* Store Info Column */}
                  <div className="w-72 self-stretch pl-5 pr-4 py-1 flex items-center gap-4">
                    <img
                      className="w-8 h-8 rounded-md object-cover"
                      src={tienda.photoApp ? tienda.photoApp : 'N'}
                      alt={'S'}
                    />
                    <div className="inline-flex flex-col">
                      <div className="text-base font-medium leading-snug">
                        {tienda.appName || 'Sin nombre'}
                      </div>
                    </div>
                  </div>

                  {/* Empresa ID Column */}
                  <div className="w-40 self-stretch pl-5 pr-4 py-1 flex items-center">
                    <div className="text-sm text-gray-600">
                      {tienda.cliente_tiendaID ?? tienda.empresaid ?? '—'}
                    </div>
                  </div>

                  {/* Estado Column */}
                  <div className="w-40 self-stretch pl-5 pr-4 py-1 flex items-center">
                    <div
                      className={`px-3 py-1 rounded-md text-xs font-bold ${
                        tienda.activo
                          ? 'bg-[#ddf6e8] text-[#28c76f]'
                          : 'bg-[#ffebee] text-[#f44336]'
                      }`}
                    >
                      {tienda.activo ? 'ACTIVO' : 'INACTIVO'}
                    </div>
                  </div>
                </div>
              ))}

              {/* Pagination */}
              <div className="self-stretch h-16 px-6 inline-flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="text-base text-gray-400 leading-snug">
                    Showing {filteredTiendas.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredTiendas.length)} of {filteredTiendas.length} entries
                  </div>
                </div>
                <div className="flex justify-center items-center gap-1.5">
                  <button
                    className="p-2.5 bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    <span className={currentPage === 1 ? 'text-gray-400' : 'text-gray-900'}>«</span>
                  </button>
                  <button
                    className="p-2.5 bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    <span className={currentPage === 1 ? 'text-gray-400' : 'text-gray-900'}>‹</span>
                  </button>

                  {/* Page numbers */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(page => {
                      // Show first page, last page, current page, and pages around current
                      return page === 1 ||
                             page === totalPages ||
                             Math.abs(page - currentPage) <= 1
                    })
                    .map((page, idx, arr) => {
                      // Add ellipsis if there's a gap
                      const showEllipsisBefore = idx > 0 && page - arr[idx - 1] > 1

                      return (
                        <React.Fragment key={page}>
                          {showEllipsisBefore && (
                            <span className="px-2 text-gray-400">...</span>
                          )}
                          <button
                            className={`min-w-9 px-2 py-2 rounded-md ${
                              page === currentPage
                                ? 'bg-[#436CFF] shadow-[0px_2px_6px_0px_rgba(115,103,240,0.30)]'
                                : 'bg-gray-100'
                            }`}
                            onClick={() => setCurrentPage(page)}
                          >
                            <span className={`text-xs ${page === currentPage ? 'text-white' : 'text-gray-900'}`}>
                              {page}
                            </span>
                          </button>
                        </React.Fragment>
                      )
                    })
                  }

                  <button
                    className="p-2.5 bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <span className={currentPage === totalPages ? 'text-gray-400' : 'text-gray-900'}>›</span>
                  </button>
                  <button
                    className="p-2.5 bg-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    <span className={currentPage === totalPages ? 'text-gray-400' : 'text-gray-900'}>»</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </BootstrapDialog>

      {/* Dialog de Edición */}
      <Dialog open={editDialogOpen} onClose={() => !isSaving && setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Editar Tienda
          <IconButton
            aria-label="close"
            onClick={() => !isSaving && setEditDialogOpen(false)}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
            disabled={isSaving}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Campo de Nombre */}
            <TextField
              fullWidth
              label="Nombre de la Tienda"
              value={editNombre}
              onChange={(e) => setEditNombre(e.target.value)}
              disabled={isSaving}
            />

            {/* Carga de Imagen */}
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Foto de Negocio
              </Typography>
              <Box
                sx={{
                  border: '2px dashed #ccc',
                  borderRadius: 2,
                  p: 3,
                  textAlign: 'center',
                  cursor: 'pointer',
                  '&:hover': { borderColor: 'primary.main' }
                }}
                onClick={() => !isSaving && document.getElementById('edit-image-input')?.click()}
              >
                <input
                  id="edit-image-input"
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageChange}
                  disabled={isSaving}
                />
                {imagePreview ? (
                  <Box>
                    <Avatar
                      src={imagePreview}
                      sx={{ width: 100, height: 100, mx: 'auto', mb: 2 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Click para cambiar imagen
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Click para seleccionar una imagen
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setEditDialogOpen(false)} disabled={isSaving}>
            Cancelar
          </Button>
          <Button
            onClick={handleSaveEdit}
            variant="contained"
            disabled={isSaving || !editNombre.trim()}
          >
            {isSaving ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ViewStoresDialog
