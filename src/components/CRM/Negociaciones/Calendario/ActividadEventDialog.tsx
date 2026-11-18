'use client'

import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { limpiarHtml } from "@/components/CRM/Funciones/Funciones"

import { ACTIVITY_TYPES, isActivityOverdue, parseCalendarDate } from './calendarActivities'
import type { CalendarActivity } from './calendarActivities'

const Field = ({ label, value }: { label: string; value?: string }) =>
  value ? (
    <Grid item xs={12} sm={6}>
      <Typography variant='caption' color='text.secondary'>
        {label}
      </Typography>
      <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{value}</Typography>
    </Grid>
  ) : null

const formatDate = (value?: string) => (value ? parseCalendarDate(value).toLocaleString('es-DO') : '')

const ActividadEventDialog = ({ activity, onClose }: { activity: CalendarActivity | null; onClose: () => void }) => {
  if (!activity) return null
  const overdue = isActivityOverdue(activity)
  const status = activity.cancelled
    ? 'Cancelada'
    : activity.completed
      ? 'Realizada'
      : overdue
        ? 'Vencida'
        : activity.kind === 'solicitud' && !activity.status
          ? 'Registrada'
          : 'Pendiente'

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth='sm'>
      <DialogTitle className='flex items-center gap-2'>
        <i className={ACTIVITY_TYPES[activity.kind].icon} aria-hidden />
        {ACTIVITY_TYPES[activity.kind].label}
        <Chip size='small' label={status} color={overdue ? 'error' : activity.completed ? 'success' : 'warning'} />
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={4}>
          <Field label='Titulo' value={activity.title} />
          <Field label='Negociación' value={activity.dealId ? `#${activity.dealId}` : undefined} />
          <Field label='Inicio' value={formatDate(activity.start)} />
          <Field label='Fin / Fecha límite' value={formatDate(activity.end || activity.dueAt)} />
          <Field label='Vendedor' value={activity.sellerName} />
          <Field label='Responsable / Creador' value={activity.responsibleName} />
          <Field label='Objetivo / Asunto' value={activity.subject} />
          <Field label='Estado registrado' value={activity.status} />
          <Field label='Descripción' value={limpiarHtml(activity.description)} />
          <Field label='Conclusión' value={activity.conclusion} />
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default ActividadEventDialog
