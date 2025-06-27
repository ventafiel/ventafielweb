import React, { useState } from 'react';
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
 InsertDriveFile as FileIcon,
} from '@mui/icons-material';
import CustomTextField from '@/@core/components/mui/TextField';

interface DialogoSubirArchivoProps {
 open: boolean;
 onClose: () => void;
 onGuardar: (titulo: string, archivo: File | null) => void;
}

const DialogoSubirArchivo: React.FC<DialogoSubirArchivoProps> = ({
 open,
 onClose,
 onGuardar
}) => {
 const theme = useTheme();
 const [titulo, setTitulo] = useState('');
 const [archivo, setArchivo] = useState<File | null>(null);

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
     <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2 }}>
       <Typography variant="h5" sx={{ fontWeight: 500 }}>
         Subir Archivo
       </Typography>
       <IconButton onClick={handleClose} size="small">
         <CloseIcon />
       </IconButton>
     </DialogTitle>

     <DialogContent sx={{ px: 3, pb: 2 }}>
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
         <FileIcon sx={{ 
           fontSize: 48, 
           color: theme.palette.text.disabled, 
           mb: 2 
         }} />
         <Typography variant="body1" color="textSecondary" sx={{ mb: 1 }}>
           Insertar Documento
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
           Buscar Archivo
         </Button>
         
         <input
           id="file-input"
           type="file"
           accept=".pdf"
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

     <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'space-between' }}>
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