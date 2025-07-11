import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { format } from 'date-fns'
import type { SupportRequestMappedType } from '@/types/apps/Request'

interface DetallesSolicitudProps {
  open: boolean
  onClose: () => void
  data: SupportRequestMappedType | null
}

const DetallesSolicitud = ({ open, onClose, data }: DetallesSolicitudProps) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Detalles de la Solicitud</DialogTitle>
      <DialogContent dividers>
        {data && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Typography variant="subtitle2">Cliente:</Typography>
            <Typography variant="body1">{data.nombreCliente}</Typography>
            <Typography variant="subtitle2">Título:</Typography>
            <Typography variant="body1">{data.titulo}</Typography>
            <Typography variant="subtitle2">Tipo de Solicitud:</Typography>
            <Typography variant="body1">{data.tipoSolicitud}</Typography>
            <Typography variant="subtitle2">Fecha de Solicitud:</Typography>
            <Typography variant="body1">{data.fechaSolicitud ? format(new Date(data.fechaSolicitud), 'dd/MM/yyyy') : ''}</Typography>
            <Typography variant="subtitle2">Estado:</Typography>
            <Typography variant="body1">{data.estado}</Typography>
            <Typography variant="subtitle2">Descripción:</Typography>
            <Typography variant="body1" style={{ whiteSpace: 'pre-line' }}>{data.descripcion}</Typography>
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default DetallesSolicitud 