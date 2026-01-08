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
} from '@mui/material';
import {
  Close as CloseIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import CustomTextField from '@/@core/components/mui/TextField';

interface IndicacionEditData {
  id?: number;
  titulo?: string;
  urlArchivo?: string;
  archivoMedicoId?: number;
}

interface DialogoSubirArchivoProps {
  open: boolean;
  onClose: () => void;
  onGuardar: (titulo: string, archivo: File | null) => void;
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

  useEffect(() => {
    if (open && editData) {
      setTitulo(editData.titulo || '')
      setArchivo(null)
    } else if (open && !editData) {
      setTitulo('')
      setArchivo(null)
    }
  }, [open, editData])

 const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
   const file = event.target.files?.[0] || null;

   setArchivo(file);
 };

 const handleGuardar = () => {
   onGuardar(titulo, archivo);
   handleClose();
 };

 const handleClose = () => {
   setTitulo('');
   setArchivo(null);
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
         sx={{ mb: 4 }}
       />

       <Box
         sx={{
           border: `2px dashed ${theme.palette.divider}`,
           borderRadius: 2,
           py: 8,
           px: 4,
           textAlign: 'center',
           backgroundColor: theme.palette.mode === 'dark'
             ? theme.palette.grey[700]
             : theme.palette.grey[50],
           cursor: 'pointer',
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
        <ImageIcon sx={{
          fontSize: 48,
          color: theme.palette.text.disabled,
          mb: 2
        }} />
        <Typography variant="body1" color="textSecondary" sx={{ mb: 1 }}>
          Insertar Imagen
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
          JPG, PNG, GIF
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

        <input
          id="file-input"
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
       </Box>

       {archivo && (
         <Typography variant="body2" sx={{ mt: 2, color: 'success.main' }}>
           Archivo seleccionado: {archivo.name}
         </Typography>
       )}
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
