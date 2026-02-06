import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  IconButton,
  Box,
  Typography,
  CircularProgress,
} from '@mui/material';
import {
  Close as CloseIcon,
} from '@mui/icons-material';
import { GetDocumentosPerfilMedico } from '@/libs/Autorizaciones/AutorizacionesApi';

interface DocumentoPerfil {
  idPerfil: number;
  documentoUrl: string;
  tipoDocumento: string;
  created: string;
}

interface DocumentosPerfilModalProps {
  open: boolean;
  onClose: () => void;
  idPerfil?: number | null;
  tipoDocumentoInicial?: 'ID' | 'Seguro Medico' | null;
}

const DocumentosPerfilModal: React.FC<DocumentosPerfilModalProps> = ({
  open,
  onClose,
  idPerfil,
  tipoDocumentoInicial
}) => {
  const [documentos, setDocumentos] = useState<DocumentoPerfil[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && idPerfil) {
      loadDocumentos();
    } else {
      // Reset cuando se cierra el modal
      setDocumentos([]);
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, idPerfil]);

  const loadDocumentos = async () => {
    if (!idPerfil) return;

    setLoading(true);
    setError(null);

    try {
      const response = await GetDocumentosPerfilMedico(idPerfil);

      setDocumentos(response || []);
    } catch (err: any) {
      setError(err.message || 'Error al cargar los documentos');
      setDocumentos([]);
    } finally {
      setLoading(false);
    }
  };

  // Obtener el documento específico según el tipo
  const documento = tipoDocumentoInicial
    ? documentos.find(doc => doc.tipoDocumento === tipoDocumentoInicial)
    : null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xl"
      fullWidth
      PaperProps={{
        sx: {
          width: '90%',
          maxWidth: '1200px',
          height: '90vh',
          maxHeight: '90vh',
          m: 2,
          borderRadius: 2,
          overflow: 'hidden'
        }
      }}
      sx={{
        '& .MuiBackdrop-root': {
          backgroundColor: 'rgba(0, 0, 0, 0.5)'
        }
      }}
    >
      {/* Botón de cerrar flotante */}
      <IconButton
        onClick={onClose}
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          zIndex: 1301,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          color: 'white',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.7)'
          }
        }}
        size="large"
      >
        <CloseIcon />
      </IconButton>

      <DialogContent
        sx={{
          p: 0,
          m: 0,
          height: '100%',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <CircularProgress sx={{ color: 'white' }} />
          </Box>
        ) : error ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Typography color="error" sx={{ color: 'white' }}>{error}</Typography>
          </Box>
        ) : !documento ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Typography color="textSecondary" sx={{ color: 'white' }}>
              No se encontró el documento solicitado
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'auto',
              p: 2
            }}
          >
            <img
              src={documento.documentoUrl}
              alt={tipoDocumentoInicial === 'ID' ? 'Cédula de Identidad' : 'Seguro Médico'}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                display: 'block'
              }}
            />
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DocumentosPerfilModal;
