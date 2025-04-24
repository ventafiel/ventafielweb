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
import CustomTextField from '@/@core/components/mui/TextField'

interface AnularComprobanteModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (data: FormDataType) => void
  data?: Partial<FormDataType>;
}

const codigosModificacion = [
  { value: '1', label: 'Anula el NCF modificado' },
  { value: '2', label: 'Corrige Texto del Comprobante Fiscal modificado' },
  { value: '3', label: 'Corrige montos del NCF modificado' },
  { value: '4', label: 'Reemplazo NCF emitido en contingencia' },
  { value: '5', label: 'Referencia Factura Consumo Electrónica' },
]

interface FormDataType {
  ncf: string;
  rnc_empresa: string;
  rnc_cliente: string;
  razon_social: string;
  InformacionReferencia: {
    NCFModificado: string;
    FechaNCFModificado: string;
    CodigoModificacion: string;
    RazonModificacion: string;
  };
}

const defaultData: FormDataType = {
  ncf: '',
  rnc_empresa: '',
  rnc_cliente: '',
  razon_social: '',
  InformacionReferencia: {
    NCFModificado: '',
    FechaNCFModificado: '',
    CodigoModificacion: '',
    RazonModificacion: '',
  },
}

const AnularComprobanteModal: React.FC<AnularComprobanteModalProps> = ({ open, onClose, onConfirm, data }) => {
  const [formData, setFormData] = React.useState<FormDataType>({
    ...defaultData,
    ...data,
    InformacionReferencia: {
      ...defaultData.InformacionReferencia,
      ...(data?.InformacionReferencia || {}),
    },
  })

  React.useEffect(() => {
    if (data) {
      setFormData({
        ...defaultData,
        ...data,
        InformacionReferencia: {
          ...defaultData.InformacionReferencia,
          ...(data.InformacionReferencia || {}),
        },
      })
    }
  }, [data])

  const handleChange = (field: string, value: any) => {
    if (field in defaultData.InformacionReferencia) {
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
          <Grid item xs={12}><CustomTextField fullWidth label="NCF" value={formData.ncf} disabled /></Grid>
          <Grid item xs={6}><CustomTextField fullWidth label="RNC Empresa" value={formData.rnc_empresa} disabled /></Grid>
          <Grid item xs={6}><CustomTextField fullWidth label="RNC Cliente" value={formData.rnc_cliente} disabled /></Grid>
          <Grid item xs={12}><CustomTextField fullWidth label="Razón Social" value={formData.razon_social} onChange={e => handleChange('razon_social', e.target.value)} /></Grid>
          <Grid item xs={12}><CustomTextField fullWidth label="NCF Modificado" value={formData.InformacionReferencia.NCFModificado} disabled /></Grid>
          <Grid item xs={12}><CustomTextField fullWidth type="date" label="Fecha del NCF Modificado" InputLabelProps={{ shrink: true }} value={formData.InformacionReferencia.FechaNCFModificado} onChange={e => handleChange('FechaNCFModificado', e.target.value)} /></Grid>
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
