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
 onClose,//
 onGuardar
}) => {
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
           border: '2px dashed #e0e0e0',
           borderRadius: 2,
           py: 8,
           px: 4,
           textAlign: 'center',
           backgroundColor: '#fafafa',
           cursor: 'pointer',
           '&:hover': {
             backgroundColor: '#f5f5f5',
             borderColor: '#d0d0d0'
           }
         }}
         onClick={() => document.getElementById('file-input')?.click()}
       >
         <FileIcon sx={{ fontSize: 48, color: '#bdbdbd', mb: 2 }} />
         <Typography variant="body1" color="textSecondary" sx={{ mb: 1 }}>
           Insertar Documento
         </Typography>
         <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
           PDF
         </Typography>
         <Button
           variant="outlined"
           sx={{
             textTransform: 'none',
             borderColor: '#2196f3',
             color: '#2196f3',
             '&:hover': {
               borderColor: '#1976d2',
               backgroundColor: 'rgba(33, 150, 243, 0.04)'
             }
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
           color: '#666',
           backgroundColor: '#f5f5f5',
           px: 3,
           '&:hover': {
             backgroundColor: '#eeeeee'
           }
         }}
       >
         Cancelar
       </Button>
       <Button
         onClick={handleGuardar}
         variant="contained"
         sx={{
           textTransform: 'none',
           backgroundColor: '#2196f3',
           px: 3,
           '&:hover': {
             backgroundColor: '#1976d2'
           }
         }}
       >
         Guardar
       </Button>
     </DialogActions>
   </Dialog>
 );
};

export default DialogoSubirArchivo;