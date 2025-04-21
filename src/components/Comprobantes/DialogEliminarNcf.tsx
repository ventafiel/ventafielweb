// components/AnularComprobanteModal.tsx
import React from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Grid,
} from '@mui/material'

interface AnularComprobanteModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (data: any) => void
}

const codigosModificacion = [
  { value: '1', label: 'Anula el NCF modificado' },
  { value: '2', label: 'Corrige Texto del Comprobante Fiscal modificado' },
  { value: '3', label: 'Corrige montos del NCF modificado' },
  { value: '4', label: 'Reemplazo NCF emitido en contingencia' },
  { value: '5', label: 'Referencia Factura Consumo Electrónica' },
]

const AnularComprobanteModal: React.FC<AnularComprobanteModalProps> = ({ open, onClose, onConfirm }) => {
  const [formData, setFormData] = React.useState({
    ncf: 'E34000000009',
    rnc_empresa: '1234567',
    rnc_cliente: '123',
    razon_social: '',
    InformacionReferencia: {
      NCFModificado: 'E3300000000001',
      FechaNCFModificado: '',
      CodigoModificacion: '',
      RazonModificacion: 'Duplicado de franklin',
    },
  })

  const handleChange = (field: string, value: any) => {
    if (field in formData.InformacionReferencia) {
      setFormData(prev => ({
        ...prev,
        InformacionReferencia: {
          ...prev.InformacionReferencia,
          [field]: value,
        },
      }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
  }

  const handleSubmit = () => {
    onConfirm(formData)
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Anular Comprobante</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} mt={1}>
          <Grid item xs={12}><TextField fullWidth label="NCF" value={formData.ncf} disabled /></Grid>
          <Grid item xs={6}><TextField fullWidth label="RNC Empresa" value={formData.rnc_empresa} disabled /></Grid>
          <Grid item xs={6}><TextField fullWidth label="RNC Cliente" value={formData.rnc_cliente} disabled /></Grid>
          <Grid item xs={12}><TextField fullWidth label="Razón Social" value={formData.razon_social} onChange={e => handleChange('razon_social', e.target.value)} /></Grid>
          <Grid item xs={12}><TextField fullWidth label="NCF Modificado" value={formData.InformacionReferencia.NCFModificado} disabled /></Grid>
          <Grid item xs={12}><TextField fullWidth type="date" label="Fecha del NCF Modificado" InputLabelProps={{ shrink: true }} value={formData.InformacionReferencia.FechaNCFModificado} onChange={e => handleChange('FechaNCFModificado', e.target.value)} /></Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              select
              label="Código Modificación"
              value={formData.InformacionReferencia.CodigoModificacion}
              onChange={e => handleChange('CodigoModificacion', e.target.value)}
            >
              {codigosModificacion.map(op => (
                <MenuItem key={op.value} value={op.value}>{`${op.value}: ${op.label}`}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12}><TextField fullWidth label="Razón de la Modificación" value={formData.InformacionReferencia.RazonModificacion} onChange={e => handleChange('RazonModificacion', e.target.value)} /></Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={handleSubmit}>Confirmar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default AnularComprobanteModal
