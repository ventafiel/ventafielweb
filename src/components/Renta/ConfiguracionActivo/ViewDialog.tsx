'use client';
import React from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, CircularProgress } from '@mui/material';
import type {RentaActivos} from '@/libs/Renta/RentaConfiguraciones';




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
          <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>
        ) : activoDetails ? (
          <Box>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>ID:</strong> {activoDetails.id}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Empresa ID:</strong> {activoDetails.empresaId}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Nombre:</strong> {activoDetails.nombre}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Código Serial:</strong> {activoDetails.codigoSerial || 'N/A'}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Referencia Placa:</strong> {activoDetails.referenciaPlaca || 'N/A'}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Descripción:</strong> {activoDetails.descripcion || 'N/A'}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Precio:</strong> ${activoDetails.precio.toLocaleString()}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Modalidad Renta:</strong> {activoDetails.modalidadRenta}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Mínimo Renta:</strong> {activoDetails.minimoRenta}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Categoría ID:</strong> {activoDetails.categoriaActivoId}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}><strong>Nombre Categoría:</strong> {activoDetails.categoriaName}</Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Imagen:</strong> {activoDetails.imagen?.url ? (
                <a href={activoDetails.imagen.url} target="_blank" rel="noopener noreferrer">{activoDetails.imagen.url}</a>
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

export default ViewActivoDialog