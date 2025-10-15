'use client'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  CircularProgress,
  Box,
  Typography,
  styled
} from '@mui/material'
import React, { useState, useEffect } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import { GetEmpresasTiendaByMarketplace } from '@/libs/CRMApi/AppsRequests'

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

  return (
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
                  <Avatar sx={{ bgcolor: getAvatarColor(tienda.nombre || tienda.appName || 'T') }}>
                    {(tienda.nombre || tienda.appName || 'T').charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={tienda.nombre || tienda.appName || 'Sin nombre'}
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
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </BootstrapDialog>
  )
}

export default ViewStoresDialog
