'use client'

import { useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'

import CustomAvatar from '@/@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import { ActualizarConclusionPresentacion } from '@/libs/CRMApi/NegotiationsRequests'
import type { PresentacionCalendarDTO } from '@/libs/CRMApi/PresentacionesCalendarApi'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import { limpiarHtml } from "@/components/CRM/Funciones/Funciones"

type Props = {
  open: boolean
  onClose: () => void
  presentacion: PresentacionCalendarDTO | null
  deals: SupervidorNegociacionDTO[]
  onUpdated?: () => void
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

const hasRealStarDate = (s?: string | null): boolean => {
  if (!s) return false

  const d = new Date(s)

  if (Number.isNaN(d.getTime())) return false

  return d.getFullYear() > 1900
}

const toDateTimeLocal = (s?: string | null): string => (s ? s.slice(0, 16) : '')

const PresentacionEventDialog = ({ open, onClose, presentacion, deals, onUpdated }: Props) => {
  const [conclusion, setConclusion] = useState<string>('')
  const [eventDate, setEventDate] = useState<string>('')
  const [saving, setSaving] = useState(false)
  const [alert, setAlert] = useState<{ severity: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    if (open && presentacion) {
      setConclusion(presentacion.Conclusion ?? '')
      setEventDate(hasRealStarDate(presentacion.StarDate) ? toDateTimeLocal(presentacion.StarDate) : '')
      setAlert(null)
    }
  }, [open, presentacion])

  if (!presentacion) return null

  const createdAtValid = presentacion.CreatedAt && !isNaN(new Date(presentacion.CreatedAt).getTime())

  const createdAt = createdAtValid ? new Date(presentacion.CreatedAt as string).toLocaleDateString('es') : '-'

  const createdAtTime = createdAtValid
    ? new Date(presentacion.CreatedAt as string).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: true })
    : '-'

  const cliente = presentacion.ContactName || presentacion.CompanyName || '-'
  const vendedor = presentacion.SellerName || presentacion.SupportSellerId || '-'

  const descripcion =
    presentacion.CompanyName ||
    presentacion.NameDeals ||
    presentacion.Description ||
    ''

  const amount = Number(presentacion.QuantityA ?? 0)

  // TODO(debug): quitar después de validar por qué no se muestra la sección Conclusión
  console.log('[PresentacionEventDialog] debug', {
    Id: presentacion.Id,
    StarDate: presentacion.StarDate,
    Conclusion: presentacion.Conclusion,
    hasRealStarDate: hasRealStarDate(presentacion.StarDate),
    full: presentacion
  })

  const showConclusionSection = hasRealStarDate(presentacion.StarDate) && presentacion.Id != null

  const handleSaveConclusion = async () => {
    if (!presentacion.Id) return

    setAlert(null)
    setSaving(true)

    try {
      await ActualizarConclusionPresentacion({
        activityTrackingId: presentacion.Id,
        conclusion,
        starDate: eventDate || null,
        endDate: eventDate || null
      })

      setAlert({ severity: 'success', message: 'Conclusión guardada correctamente' })
      onUpdated?.()
    } catch (err) {
      console.error('Error guardando conclusión:', err)
      setAlert({ severity: 'error', message: 'No se pudo guardar la conclusión' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Presentación #{presentacion.ContactCode || '-'}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Field label='Titulo' value={cliente} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Field label='Fecha de creación' value={createdAt} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Field label='Hora' value={createdAtTime} />
          </Grid>

          <Grid item xs={6} sm={3}>
            <Field label='Cantidad' value={presentacion.Quantity || '-'} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Field
              label='Monto'
              value={amount === 0 ? '-' : `$${amount.toLocaleString()}`}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field
              label='Negociación'
              value={
                (presentacion.DealsId != null &&
                  deals.find(d => d.number === presentacion.DealsId)?.description) ||
                'Sin negociación enlazada'
              }
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant='caption' color='text.secondary'>
              Vendedor
            </Typography>
            <div className='flex items-center gap-2 mt-1'>
              {presentacion.SellerImage ? (
                <CustomAvatar src={presentacion.SellerImage} size={34} />
              ) : null}
              <Typography className='font-medium' color='text.primary'>
                {vendedor}
              </Typography>
            </div>
          </Grid>

          {descripcion && (
            <Grid item xs={12}>
              <Typography variant='caption' color='text.secondary'>
                Descripción
              </Typography>
              <Typography
                className='font-medium'
                color='text.primary'
                sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
              >
                {limpiarHtml(descripcion)}
              </Typography>
            </Grid>
          )}

          {showConclusionSection && (
            <>
              <Grid item xs={12}>
                <Divider />
              </Grid>

              {alert && (
                <Grid item xs={12}>
                  <Alert severity={alert.severity}>{alert.message}</Alert>
                </Grid>
              )}

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  type='datetime-local'
                  label='Fecha de presentación'
                  InputLabelProps={{ shrink: true }}
                  value={eventDate}
                  onChange={e => setEventDate(e.target.value)}
                  disabled={saving}
                />
              </Grid>

              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  multiline
                  rows={4}
                  label='Conclusión'
                  placeholder='Llenar después de realizada la presentación'
                  value={conclusion}
                  onChange={e => setConclusion(e.target.value)}
                  disabled={saving}
                />
              </Grid>

              <Grid item xs={12} className='flex justify-end'>
                <Button
                  variant='contained'
                  onClick={handleSaveConclusion}
                  disabled={saving}
                >
                  {saving ? 'Guardando...' : 'Guardar conclusión'}
                </Button>
              </Grid>
            </>
          )}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default PresentacionEventDialog
