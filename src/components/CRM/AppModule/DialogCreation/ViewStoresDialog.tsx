'use client'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  CircularProgress,
  Box,
  Typography,
  styled,
  Button,
  TextField,
  Chip,
  Tooltip
} from '@mui/material'
import React, { useState, useEffect } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import EditIcon from '@mui/icons-material/Edit'
import ToggleOnIcon from '@mui/icons-material/ToggleOn'
import ToggleOffIcon from '@mui/icons-material/ToggleOff'
import { GetEmpresasTiendaByMarketplace, UpdateEmpresaTienda, ToggleEmpresaTiendaStatus } from '@/libs/CRMApi/AppsRequests'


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
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedTienda, setSelectedTienda] = useState<Tienda | null>(null)
  const [editNombre, setEditNombre] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [isSaving, setIsSaving] = useState(false)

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

  const getAvatarColor = (name: string) => {
    const colors = ['#f44336', '#4caf50', '#ff9800', '#2196f3', '#9c27b0', '#e91e63']
    const index = name.charCodeAt(0) % colors.length

    return colors[index]
  }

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

    const response = await fetch('/api/Empresa', {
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

  return (
    <>
      <BootstrapDialog
        onClose={handleClose}
        aria-labelledby="view-stores-dialog-title"
        open={open}
        maxWidth="md"
        fullWidth
      >
      <DialogTitle sx={{ m: 0, p: 2 }} id="view-stores-dialog-title">
        Tiendas de {marketplaceName || 'Marketplace'}
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        ) : tiendas.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No hay tiendas asociadas a este marketplace
            </Typography>
          </Box>
        ) : (
          <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
            {tiendas.map((tienda, index) => (
              <ListItem key={tienda.id || index} divider={index < tiendas.length - 1}>
                <ListItemAvatar>
                  <Avatar 
                    src={tienda.photoNegocio} 
                    sx={{ bgcolor: getAvatarColor(tienda.nombre || tienda.appName || 'T') }}
                  >
                    {(tienda.nombre || tienda.appName || 'T').charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography>{tienda.nombre || tienda.appName || 'Sin nombre'}</Typography>
                      <Chip 
                        label={tienda.activo ? 'ACTIVO' : 'INACTIVO'}
                        size="small"
                        sx={{
                          backgroundColor: tienda.activo ? '#ddf6e8' : '#ffebee',
                          color: tienda.activo ? '#28c76f' : '#f44336',
                          fontWeight: 'bold',
                          fontSize: '0.7rem'
                        }}
                      />
                    </Box>
                  }
                  secondary={
                    <>
                      {tienda.empresaUserEmail && (
                        <Typography component="span" variant="body2" color="text.primary">
                          {tienda.empresaUserEmail}
                        </Typography>
                      )}
                      {tienda.empresaid && (
                        <Typography component="span" variant="body2" color="text.secondary" display="block">
                          ID: {tienda.empresaid}
                        </Typography>
                      )}
                    </>
                  }
                />
                <ListItemSecondaryAction>
                  <Tooltip title={tienda.activo ? 'Desactivar' : 'Activar'}>
                    <IconButton onClick={() => handleToggleActivo(tienda)}>
                      {tienda.activo ? <ToggleOnIcon color="success" /> : <ToggleOffIcon color="disabled" />}
                    </IconButton>
                  </Tooltip>
                  <IconButton edge="end" onClick={() => handleEditClick(tienda)}>
                    <EditIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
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
