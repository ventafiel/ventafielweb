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
  Alert
} from '@mui/material'
import Typography from '@mui/material/Typography'
import CustomTextField from '@/@core/components/mui/TextField'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetTiposNcf } from '@/libs/ComprobantesApi/SecuenciasRequest'
import { PostFactura } from '@/libs/ComprobantesApi/ComprobantesRequest'

type Tipos = {
  tipos?: { nombre?: string; tipo?: number }[]
}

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

export interface FormDataType {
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
  monto?: number;
  itbis?: number;
  formapago?: string | number;
  operario?: string;
  terminal?: string;
  producto?: string;
  date?: string;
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

const getFormaPagoIdString = (fp: string | null | undefined): string => {
  if (!fp) return '1'
  const lower = fp.toLowerCase()

  if (lower.includes('efectivo')) return '1'
  if (lower.includes('cheque') || lower.includes('transferencia') || lower.includes('depósito') || lower.includes('deposito')) return '2'
  if (lower.includes('tarjeta')) return '3'
  if (lower.includes('crédito') || lower.includes('credito')) return '4'
  if (lower.includes('nota')) return '5'
  if (lower.includes('mixto')) return '6'
  if (!isNaN(Number(fp))) return fp

  return '1'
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

  const [alert, setAlert] = React.useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const [loading, setLoading] = React.useState(false)

  const valor = JSON.parse(localStorage.getItem('Values') || '{}')
  const optiostipos = UseFidelizacionHook(GetTiposNcf, valor.rnc).data as Tipos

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

  const handleSubmit = async () => {
    setLoading(true)
    setAlert(null)

    let formattedFechaMod = formData.InformacionReferencia.FechaNCFModificado

    if (formattedFechaMod && formattedFechaMod.includes('-')) {
      const parts = formattedFechaMod.split('-')

      if (parts.length === 3 && parts[0].length === 4) {
        formattedFechaMod = `${parts[2]}-${parts[1]}-${parts[0]}`
      }
    }

    const userInfo = localStorage.getItem('Userinfo')
    const parsedUserInfo = userInfo ? JSON.parse(userInfo) : {}
    const empresaId = parsedUserInfo.empresaId

    const params = {
      rnc: String(formData.rnc_empresa || ''),
      empresaid: Number(empresaId),
      tipoFactura: Number(formData.ncf || 34),
      monto: Number(formData.monto || 0),
      itbis: Number(formData.itbis || 0),
      rnc_cliente: String(formData.rnc_cliente || ''),
      date: formData.date ? new Date(formData.date).toISOString() : new Date().toISOString(),
      codigoProducto: String(formData.producto || ''),
      terminal: String(formData.terminal || ''),
      operario: String(formData.operario || ''),
      concepto: String(formData.InformacionReferencia.RazonModificacion || ''),
      formapago: getFormaPagoIdString(String(formData.formapago || '')),
      fechaEmision: new Date().toISOString(),
      tipoMoneda: 'RD',
      tipoCambio: null,

      // Anulación fields
      NCFModificado: String(formData.InformacionReferencia.NCFModificado || ''),
      FechaNCFModificado: formattedFechaMod,
      CodigoModificacion: String(formData.InformacionReferencia.CodigoModificacion || '')
    }

    try {
      const response = await PostFactura(params)

      const apiMessage =
        response?.response?.Message || response?.message || response?.Message || response?.error || response?.errors?.[0]?.message || 'Comprobante anulado correctamente'
        
      const isError = response?.status === false || response?.success === false || !!response?.response?.Message || !!response?.error

      setAlert({ message: apiMessage, severity: isError ? 'error' : 'success' })

      if (!isError) {
        onConfirm(formData)
        setTimeout(() => {
          onClose()
          setAlert(null)
        }, 1500)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)

      setAlert({ message, severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Anular Comprobante</DialogTitle>
      <DialogContent>
          <Grid container spacing={2} mt={1}>
          <Grid item xs={12}>
            <Typography>NCF</Typography>
            <CustomTextField
              select
              fullWidth
              value={String(formData.ncf || '34')}
              onChange={e => setFormData(prev => ({ ...prev, ncf: e.target.value }))}
              SelectProps={{ displayEmpty: true }}
            >
              {optiostipos.tipos?.filter(opt => opt.tipo === 34).map(option => (
                <MenuItem key={option.tipo} value={String(option.tipo)}>
                  {option.nombre}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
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
        <Button onClick={onClose} disabled={loading}>Cancelar</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Confirmando...' : 'Confirmar'}
        </Button>
      </DialogActions>
    </Dialog>
    </>
  )
}

export default AnularComprobanteModal
