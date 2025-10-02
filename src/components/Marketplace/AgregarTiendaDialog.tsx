'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import InputLabel from '@mui/material/InputLabel'
import Avatar from '@mui/material/Avatar'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// Type Imports
type TiendaType = {
  id?: number
  nombre: string
  renglón: string
  estado: 'ACTIVO' | 'INACTIVO'
  logo?: string
}

type AgregarTiendaDialogProps = {
  open: boolean
  onClose: () => void
  onSave: (tienda: TiendaType) => void
}

const renglonesOptions = [
  'Plaza',
  'Holding',
  'Ropa',
  'Maquillaje',
  'Zapatos',
  'Comida',
  'Tecnología',
  'Deportes',
  'Hogar',
  'Salud'
]

export const AgregarTiendaDialog = ({ open, onClose, onSave }: AgregarTiendaDialogProps) => {
  const [formData, setFormData] = useState<TiendaType>({
    nombre: '',
    renglón: '',
    estado: 'ACTIVO',
    logo: undefined
  })
  
  const [logoPreview, setLogoPreview] = useState<string>('')

  const handleInputChange = (field: keyof TiendaType, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {

      const reader = new FileReader()

      reader.onload = (e) => {
        const result = e.target?.result as string

        setLogoPreview(result)
        setFormData(prev => ({
          ...prev,
          logo: result
        }))
      }

      reader.readAsDataURL(file)
    }
  }

  const handleSave = () => {
    if (formData.nombre && formData.renglón) {
      onSave({
        ...formData,
        id: Date.now() // Generar ID temporal
      })
      handleClose()
    }
  }

  const handleClose = () => {
    // Reset form
    setFormData({
      nombre: '',
      renglón: '',
      estado: 'ACTIVO',
      logo: undefined
    })
    setLogoPreview('')
    onClose()
  }

  const isFormValid = formData.nombre.trim() !== '' && formData.renglón !== ''

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
        <Typography variant="h5" component="div">
          Editar Tienda
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>
          
          {/* Avatar y Form Fields en fila */}
          <Grid container spacing={3} alignItems="flex-start">
            {/* Avatar Section - Izquierda */}
            <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={logoPreview}
                  sx={{ 
                    width: 120, 
                    height: 120, 
                    border: '2px dashed #e0e0e0',
                    backgroundColor: '#f5f5f5'
                  }}
                >
                  {!logoPreview && (
                    <i className="tabler-camera text-4xl text-gray-400" />
                  )}
                </Avatar>
                
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="logo-upload"
                  type="file"
                  onChange={handleLogoUpload}
                />
                <label htmlFor="logo-upload">
                  <IconButton
                    color="primary"
                    component="span"
                    sx={{
                      position: 'absolute',
                      bottom: -8,
                      right: -8,
                      backgroundColor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      '&:hover': {
                        backgroundColor: 'action.hover'
                      }
                    }}
                    size="small"
                  >
                    <i className="tabler-camera text-lg" />
                  </IconButton>
                </label>
              </Box>
            </Grid>

            {/* Form Fields - Derecha */}
            <Grid item xs={12} sm={8}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <CustomTextField
                    label="Nombre de la Tienda"
                    fullWidth
                    required
                    value={formData.nombre}
                    onChange={(e) => handleInputChange('nombre', e.target.value)}
                    placeholder="Ej: Pizzarelli"
                    size="small"
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth required size="small">
                    <InputLabel>Renglón</InputLabel>
                    <Select
                      value={formData.renglón}
                      onChange={(e) => handleInputChange('renglón', e.target.value)}
                      label="Renglón"
                    >
                      {renglonesOptions.map((renglón) => (
                        <MenuItem key={renglón} value={renglón}>
                          {renglón}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.estado === 'ACTIVO'}
                        onChange={(e) => handleInputChange('estado', e.target.checked ? 'ACTIVO' : 'INACTIVO')}
                        color="primary"
                      />
                    }
                    label="Estado"
                    sx={{ ml: 0 }}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'center', gap: 2 }}>
        <Button 
          onClick={handleClose}
          variant="outlined"
          color="inherit"
          sx={{ minWidth: 100 }}
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleSave}
          variant="contained"
          color="primary"
          disabled={!isFormValid}
          sx={{ minWidth: 100 }}
        >
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AgregarTiendaDialog
