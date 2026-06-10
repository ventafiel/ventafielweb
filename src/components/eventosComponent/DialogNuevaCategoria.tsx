import { useState } from 'react'
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Typography, 
  Grid 
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'

interface DialogNuevaCategoriaProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: { nombre: string; descripcion: string }) => void
}

const DialogNuevaCategoria = ({ open, onClose, onSubmit }: DialogNuevaCategoriaProps) => {
  const [nombreCategoria, setNombreCategoria] = useState('')
  const [descripcionCategoria, setDescripcionCategoria] = useState('')

  const handleClose = () => {
    setNombreCategoria('')
    setDescripcionCategoria('')
    onClose()
  }

  const handleSubmit = () => {
    onSubmit({
      nombre: nombreCategoria,
      descripcion: descripcionCategoria
    })
    handleClose()
  }

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        <Typography variant="h5" component="div">
          Nueva Categoría
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Nombre de la categoría
            </Typography>
            <CustomTextField
              fullWidth
              placeholder="Nombre de la categoría"
              value={nombreCategoria}
              onChange={(e) => setNombreCategoria(e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Descripción
            </Typography>
            <CustomTextField
              fullWidth
              multiline
              rows={4}
              placeholder="Descripción"
              value={descripcionCategoria}
              onChange={(e) => setDescripcionCategoria(e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, gap: 2 }}>
        <Button 
          variant="outlined" 
          onClick={handleClose}
          sx={{ minWidth: 100 }}
        >
          Cancelar
        </Button>
        <Button 
          variant="contained" 
          onClick={handleSubmit}
          sx={{ minWidth: 100 }}
        >
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogNuevaCategoria
