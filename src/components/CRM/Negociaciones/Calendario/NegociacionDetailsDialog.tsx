'use client'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'

import CustomAvatar from '@/@core/components/mui/Avatar'
import {
  getPhaseHexColor,
  type SupervidorNegociacionDTO
} from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import { limpiarHtml } from "@/components/CRM/Funciones/Funciones"


type Props = {
  open: boolean
  onClose: () => void
  deal: SupervidorNegociacionDTO | null
}

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <Typography variant='caption' color='text.secondary'>
      {label}
    </Typography>
    <Typography className='font-medium' color='text.primary'>
      {value}
    </Typography>
  </div>
)

const NegociacionDetailsDialog = ({ open, onClose, deal }: Props) => {
  if (!deal) return null

  const closeDate = deal.closeDate && !isNaN(new Date(deal.closeDate).getTime())
    ? new Date(deal.closeDate).toLocaleString('es')
    : 'Sin fecha de cierre'

 
  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Negociación #{deal.number}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Field label='Titulo' value={deal.clientProspectName} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field
              label='Tipo'
              value={
                <Chip
                  label={deal.tipo === 'C' ? 'Cliente' : 'Prospecto'}
                  color={deal.tipo === 'C' ? 'primary' : 'secondary'}
                  size='small'
                  variant='tonal'
                />
              }
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Field
              label='Etapa'
              value={
                <Chip
                  label={deal.phase}
                  size='small'
                  style={{
                    backgroundColor: getPhaseHexColor(deal.phase),
                    color: '#fff',
                    fontWeight: 500
                  }}
                />
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field label='Monto' value={`$${deal.amount.toLocaleString()}`} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Field label='Producto' value={deal.product} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field label='Fecha de cierre' value={closeDate} />
          </Grid>

          <Grid item xs={12}>
            <Typography variant='caption' color='text.secondary'>
              Responsable
            </Typography>
            <div className='flex items-center gap-2 mt-1'>
              <CustomAvatar src={deal.sellerPhoto} size={34} />
              <Typography className='font-medium' color='text.primary'>
                {deal.sellerName}
              </Typography>
            </div>
          </Grid>

          <Grid item xs={6} sm={3}>
            <Field label='Tareas' value={deal.tasks} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Field label='Solicitudes' value={deal.requests} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Field label='Llamadas' value={deal.callings} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Field label='Visitas' value={deal.visits} />
          </Grid>

          {deal.description && (
            <Grid item xs={12}>
              <Field label='Descripción' value={limpiarHtml(deal.description)} />
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default NegociacionDetailsDialog
