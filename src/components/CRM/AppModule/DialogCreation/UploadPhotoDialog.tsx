'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Box,
  Typography,
  CircularProgress,
  Avatar
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { UpdateAppPhoto } from '@/libs/CRMApi/AppsRequests'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

interface UploadPhotoDialogProps {
  open: boolean
  onClose: () => void
  appId: number | undefined
  empresaId: number | undefined
  appName: string | undefined
  onSuccess: () => void
}

const UploadPhotoDialog: React.FC<UploadPhotoDialogProps> = ({
  open,
  onClose,
  empresaId,
  appName,
  onSuccess
}) => {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      
      reader.readAsDataURL(file)
    }
  }

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData()
    
    formData.append('file', file)

    try {
      const response = await fetch(imageUploadRoutes.Empresa, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Error uploading file')
      }

      const result = await response.json()

      return result?.url || result
    } catch (error) {
      console.error('Error uploading file:', error)
      throw error
    }
  }

  const handleSubmit = async () => {
    if (!imageFile || !empresaId) return

    setIsUploading(true)

    try {
      // Primero subir la imagen
      const photoUrl = await uploadFile(imageFile)

      // Luego actualizar la app con la URL de la foto usando el endpoint
      await UpdateAppPhoto({
        id: empresaId,
        photoApp: photoUrl
      })

      // Cerrar el dialog y notificar éxito
      handleClose()
      onSuccess()
    } catch (error) {
      console.error('Error uploading photo:', error)
      alert('Error al subir la foto. Por favor, intente de nuevo.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleClose = () => {
    setImageFile(null)
    setImagePreview('')
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        Subir Foto de App
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500]
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, py: 2 }}>
          <Typography variant="body1" color="text.secondary">
            <strong>App:</strong> {appName || 'N/A'}
          </Typography>

          {/* Preview de la imagen */}
          {imagePreview && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <Avatar
                src={imagePreview}
                alt="Preview"
                variant="rounded"
                sx={{ width: 200, height: 200 }}
              />
            </Box>
          )}

          {/* Botón para seleccionar imagen */}
          <Box
            sx={{
              border: '2px dashed #ccc',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              '&:hover': {
                borderColor: '#999',
                backgroundColor: '#f5f5f5'
              }
            }}
            onClick={() => document.getElementById('photo-upload-input')?.click()}
          >
            <input
              id="photo-upload-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
            {imagePreview ? (
              <Typography variant="body2" color="text.secondary">
                Click para cambiar la imagen
              </Typography>
            ) : (
              <>
                <Typography variant="body2" color="text.secondary">
                  Click para seleccionar una imagen
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                  Formatos permitidos: JPG, PNG, GIF
                </Typography>
              </>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={isUploading}>
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!imageFile || isUploading}
          startIcon={isUploading ? <CircularProgress size={20} /> : null}
        >
          {isUploading ? 'Subiendo...' : 'Subir Foto'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default UploadPhotoDialog
