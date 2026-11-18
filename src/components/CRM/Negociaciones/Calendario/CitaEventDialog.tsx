'use client'

import { ActivityNotesContent } from './ActividadEventDialog'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import CustomAvatar from '@/@core/components/mui/Avatar'
import type { CitaCalendarioDTO } from '@/libs/CRMApi/CalendarNegociacionesApi'

type Props = {
  open: boolean
  onClose: () => void
  cita: CitaCalendarioDTO | null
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

const formatDateTime = (value?: string) => {
  if (!value) return '-'

  const d = new Date(value)

  return isNaN(d.getTime()) || d.getFullYear() < 1900 ? '-' : d.toLocaleString('es-DO')
}

const CitaEventDialog = ({ open, onClose, cita }: Props) => {
  if (!cita) return null

  const amount = Number(cita.Amount ?? 0)

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Cita #{cita.AppoimentId || '-'}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Field label='Título' value={cita.AppoimentTitle || '-'} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field label='Prospecto / Cliente' value={cita.ProspectName || '-'} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Field label='Fecha inicio' value={formatDateTime(cita.StarDate)} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field label='Fecha fin' value={formatDateTime(cita.EndDate)} />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Field
              label='Monto'
              value={amount === 0 ? '-' : `$${amount.toLocaleString()}`}
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant='caption' color='text.secondary'>
              Vendedor
            </Typography>
            <div className='flex items-center gap-2 mt-1'>
              {cita.SellerImage ? <CustomAvatar src={cita.SellerImage} size={34} /> : null}
              <Typography className='font-medium' color='text.primary'>
                {cita.SellerName || '-'}
              </Typography>
            </div>
          </Grid>

          {cita.Description && (
            <Grid item xs={12}>
              <Typography variant='caption' color='text.secondary'>
                Descripción
              </Typography>
              <Typography
                component='div'
                className='font-medium'
                color='text.primary'
                sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
              >
                <ActivityNotesContent value={cita.Description} />
              </Typography>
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

export default CitaEventDialog
