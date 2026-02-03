import React, { useState, useEffect } from 'react';
import {
 Dialog,
 DialogTitle,
 DialogContent,
 DialogActions,
 IconButton,
 Typography,
 Button,
 Box,
 useTheme,
 FormControl,
 InputLabel,
 Select,
 MenuItem,
 CircularProgress,
} from '@mui/material';
import {
  Close as CloseIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
} from '@mui/icons-material';
import CustomTextField from '@/@core/components/mui/TextField';
import { getDoctoresByEmpresaId } from '@/libs/Autorizaciones/AutorizacionesApi';

interface IndicacionEditData {
  id?: number;
  titulo?: string;
  urlArchivo?: string;
  archivoMedicoId?: number;
  medicoId?: number;
}

interface DialogoSubirArchivoProps {
  open: boolean;
  onClose: () => void;
  onGuardar: (titulo: string, archivo: File | null, medicoId: number | null) => void;
  editData?: IndicacionEditData | null;
  pacienteId?: number;
}

const DialogoSubirArchivo: React.FC<DialogoSubirArchivoProps> = ({
  open,
  onClose,
  onGuardar,
  editData
}) => {
  const theme = useTheme();
  const [titulo, setTitulo] = useState('');
  const [archivo, setArchivo] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [medicoId, setMedicoId] = useState<number | null>(null);
  const [medicos, setMedicos] = useState<any[]>([]);
  const [loadingMedicos, setLoadingMedicos] = useState(false);

  useEffect(() => {
    if (open) {
      loadMedicos();

      if (editData) {
        setTitulo(editData.titulo || '')
        setArchivo(null)
        setPreviewUrl(editData.urlArchivo || null)
        setMedicoId(editData.medicoId || null)
      } else {
        setTitulo('')
        setArchivo(null)
        setPreviewUrl(null)
        setMedicoId(null)
      }
    }
  }, [open, editData])

  // Cleanup: revocar URL de objeto cuando el componente se desmonte
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl])

  const loadMedicos = async () => {
    setLoadingMedicos(true);

    try {
      const values = localStorage.getItem('Values');
      const empresaId = values ? JSON.parse(values).empresaId : 0;

      if (!empresaId) {
        setMedicos([]);

        return;
      }

      const response = await getDoctoresByEmpresaId(empresaId);

      // Filtrar solo los médicos activos
      const medicosActivos = (response || []).filter((medico: any) => medico.estado === 'ACT');

      setMedicos(medicosActivos || []);
    } catch (error) {
      setMedicos([]);
    } finally {
      setLoadingMedicos(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;

    // Limpiar preview anterior si existe
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    if (file) {
      // Validar que sea imagen o PDF
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];

      if (!validTypes.includes(file.type)) {
        alert('Por favor seleccione una imagen (JPG, PNG, GIF) o un archivo PDF');
        setPreviewUrl(null);

        return;
      }

      // Crear URL de vista previa para imágenes
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);

        setPreviewUrl(url);
      } else if (file.type === 'application/pdf') {
        // Para PDFs, mostrar el icono pero también podemos intentar mostrar una vista previa
        setPreviewUrl(null);
      }
    } else {
      setPreviewUrl(null);
    }

    setArchivo(file);
  };

  const isImage = () => {
    if (archivo) {
      return archivo.type.startsWith('image/');
    }

    if (previewUrl) {
      // Si hay previewUrl pero no archivo nuevo, es una imagen existente
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif'];
      const urlLower = previewUrl.toLowerCase();

      return imageExtensions.some(ext => urlLower.includes(ext)) || 
             previewUrl.startsWith('data:image/') ||
             previewUrl.includes('imagenesventalfiel');
    }

    return false;
  };

  const isPdf = () => {
    if (archivo) {
      return archivo.type === 'application/pdf';
    }

    if (previewUrl && !isImage()) {
      return previewUrl.toLowerCase().includes('.pdf') || previewUrl.includes('pdf');
    }

    return false;
  };

  const getFileIcon = () => {
    if (isPdf()) {
      return <PdfIcon sx={{ fontSize: 48, color: theme.palette.error.main, mb: 2 }} />;
    }

    return <ImageIcon sx={{ fontSize: 48, color: theme.palette.text.disabled, mb: 2 }} />;
  };

  const getFileTypeText = () => {
    if (isPdf()) {
      return 'PDF';
    }

    if (isImage()) {
      return 'Imagen';
    }

    return 'JPG, PNG, GIF, PDF';
  };

  const getFileName = () => {
    if (archivo) {
      return archivo.name;
    }

    if (editData?.urlArchivo) {
      // Extraer nombre del archivo de la URL
      const urlParts = editData.urlArchivo.split('/');
      const fileName = urlParts[urlParts.length - 1];

      return fileName || 'Archivo existente';
    }

    return '';
  };

 const handleGuardar = () => {
   onGuardar(titulo, archivo, medicoId);
   handleClose();
 };

  const handleClose = () => {
    // Limpiar preview URL si existe
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setTitulo('');
    setArchivo(null);
    setPreviewUrl(null);
    setMedicoId(null);
    onClose();
  };

 return (
   <Dialog
     open={open}
     onClose={handleClose}
     maxWidth="sm"
     fullWidth
     PaperProps={{
       sx: { minHeight: '500px', borderRadius: 2 }
     }}
   >
    <DialogTitle sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', pb: 2, position: 'relative', px: 5 }}>
      <Typography variant="h5" sx={{ fontWeight: 500 }}>
        {editData ? 'Editar Indicación' : 'Subir Archivo'}
      </Typography>
      <IconButton
        onClick={handleClose}
        size="small"
        sx={{ position: 'absolute', right: 20 }}
      >
        <CloseIcon />
      </IconButton>
    </DialogTitle>

     <DialogContent sx={{ px: 10, pb: 2 }}>
       <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
         Nombre del archivo o Título
       </Typography>

       <CustomTextField
         fullWidth
         placeholder="Informe Médico Detallado de Consulta General"
         value={titulo}
         onChange={(e) => setTitulo(e.target.value)}
         sx={{ mb: 3 }}
       />

       <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
         Médico
       </Typography>

       {loadingMedicos ? (
         <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
           <CircularProgress size={24} />
         </Box>
       ) : (
         <FormControl fullWidth sx={{ mb: 4 }}>
           <InputLabel>Seleccionar Médico</InputLabel>
           <Select
             value={medicoId ? String(medicoId) : ''}
             label="Seleccionar Médico"
             onChange={(e) => setMedicoId(e.target.value ? Number(e.target.value) : null)}
           >
             <MenuItem value="">
               <em>Seleccionar médico</em>
             </MenuItem>
             {medicos.map((medico) => (
               <MenuItem key={medico.doctorID} value={String(medico.doctorID)}>
                 {medico.nombreDoctor}
               </MenuItem>
             ))}
           </Select>
         </FormControl>
       )}

       <Box
         sx={{
           border: `2px dashed ${theme.palette.divider}`,
           borderRadius: 2,
           py: previewUrl && isImage() ? 2 : 8,
           px: 4,
           textAlign: 'center',
           backgroundColor: theme.palette.mode === 'dark'
             ? theme.palette.grey[700]
             : theme.palette.grey[50],
           cursor: 'pointer',
           position: 'relative',
           overflow: 'hidden',
           '&:hover': {
             backgroundColor: theme.palette.mode === 'dark'
               ? theme.palette.grey[800]
               : theme.palette.grey[100],
             borderColor: theme.palette.mode === 'dark'
               ? theme.palette.grey[600]
               : theme.palette.grey[400]
           }
         }}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        {previewUrl && isImage() ? (
          <>
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                maxHeight: '400px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                mb: 2
              }}
            >
              <img
                src={previewUrl}
                alt="Vista previa"
                style={{
                  maxWidth: '100%',
                  maxHeight: '400px',
                  objectFit: 'contain',
                  borderRadius: '8px'
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  borderRadius: '50%',
                  p: 0.5,
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.7)'
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();

                  if (previewUrl && previewUrl.startsWith('blob:')) {
                    URL.revokeObjectURL(previewUrl);
                  }

                  setArchivo(null);
                  setPreviewUrl(null);

                  // Resetear el input
                  const input = document.getElementById('file-input') as HTMLInputElement;

                  if (input) input.value = '';
                }}
              >
                <CloseIcon sx={{ color: 'white', fontSize: 20 }} />
              </Box>
            </Box>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
              {getFileName()}
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              size="small"
              sx={{
                textTransform: 'none',
              }}
            >
              Cambiar Archivo
            </Button>
          </>
        ) : previewUrl && isPdf() ? (
          <>
            <PdfIcon sx={{ fontSize: 64, color: theme.palette.error.main, mb: 2 }} />
            <Typography variant="body1" color="textSecondary" sx={{ mb: 1 }}>
              {getFileName()}
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              PDF
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'none',
              }}
            >
              Cambiar Archivo
            </Button>
          </>
        ) : (
          <>
            {getFileIcon()}
            <Typography variant="body1" color="textSecondary" sx={{ mb: 1 }}>
              Subir Archivo
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              {getFileTypeText()}
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'none',
              }}
            >
              Buscar Archivo
            </Button>
          </>
        )}

        <input
          id="file-input"
          type="file"
          accept="image/*,application/pdf"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
       </Box>

     </DialogContent>

     <DialogActions sx={{ px: 5, pb: 3, justifyContent: 'center', gap: 2 }}>
       <Button
         onClick={handleClose}
         sx={{
           textTransform: 'none',
           color: theme.palette.text.secondary,
           backgroundColor: theme.palette.mode === 'dark'
             ? theme.palette.grey[800]
             : theme.palette.grey[100],
           px: 3,
           '&:hover': {
             backgroundColor: theme.palette.mode === 'dark'
               ? theme.palette.grey[700]
               : theme.palette.grey[200]
           }
         }}
       >
         Cancelar
       </Button>
      <Button
        onClick={handleGuardar}
        variant="contained"
        color="primary"
        disabled={!titulo.trim()}
        sx={{
          textTransform: 'none',
          px: 3,
        }}
      >
        Guardar
      </Button>
     </DialogActions>
   </Dialog>
 );
};

export default DialogoSubirArchivo;
