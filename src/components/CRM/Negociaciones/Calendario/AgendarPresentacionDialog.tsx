'use client'

import { useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Alert from '@mui/material/Alert'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import { AgendarPresentacion } from '@/libs/CRMApi/NegotiationsRequests'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'

type Props = {
  open: boolean
  onClose: () => void
  deals: SupervidorNegociacionDTO[]
  defaultDealId?: number
  onCreated?: () => void
}

const AgendarPresentacionDialog = ({ open, onClose, deals, defaultDealId, onCreated }: Props) => {
  const [dealId, setDealId] = useState<number | ''>('')
  const [displayName, setDisplayName] = useState<string>('')
  const [comment, setComment] = useState<string>('')
  const [starDate, setStarDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [conclusion, setConclusion] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [alert, setAlert] = useState<{ severity: 'error' | 'success' | 'info'; message: string } | null>(null)

  useEffect(() => {
    if (open) {
      setDealId(defaultDealId ?? '')
      setDisplayName('')
      setComment('')
      setStarDate('')
      setEndDate('')
      setConclusion('')
      setAlert(null)
    }
  }, [open, defaultDealId])

  useEffect(() => {
    if (dealId === '') return

    const deal = deals.find(d => d.number === dealId)

    if (deal) setDisplayName(`Presentación - ${deal.clientProspectName}`)
  }, [dealId, deals])

  const handleSubmit = async () => {
    setAlert(null)

    if (dealId === '') {
      setAlert({ severity: 'error', message: 'Seleccione una negociación' })

      return
    }

    if (!displayName.trim()) {
      setAlert({ severity: 'error', message: 'El nombre es requerido' })

      return
    }

    if (!starDate || !endDate) {
      setAlert({ severity: 'error', message: 'Seleccione fecha de inicio y fin' })

      return
    }

    if (new Date(endDate).getTime() < new Date(starDate).getTime()) {
      setAlert({ severity: 'error', message: 'La fecha fin no puede ser menor a la fecha inicio' })

      return
    }

    try {
      setLoading(true)

      const selectedDeal = deals.find(d => d.number === dealId)

      await AgendarPresentacion({
        dealId,
        displayName,
        comment,
        starDate,
        endDate,
        clientName: selectedDeal?.clientProspectName ?? null,
        dealDescription: selectedDeal?.description ?? null
      })

      setAlert({ severity: 'success', message: 'Presentación agendada correctamente' })
      onCreated?.()
      setTimeout(() => onClose(), 800)
    } catch (err) {
      console.error('Error agendando presentación:', err)
      setAlert({ severity: 'error', message: 'No se pudo agendar la presentación' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle className='flex justify-between items-center'>
        <Typography variant='h5'>Agendar Presentación</Typography>
        <IconButton onClick={onClose} size='small'>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={4}>
          {alert && (
            <Grid item xs={12}>
              <Alert severity={alert.severity}>{alert.message}</Alert>
            </Grid>
          )}

          <Grid item xs={12}>
            <CustomTextField
              select
              fullWidth
              required
              label='Negociación'
              value={dealId}
              onChange={e => setDealId(e.target.value === '' ? '' : Number(e.target.value))}
              SelectProps={{ displayEmpty: true }}
              disabled={loading}
            >
              <MenuItem value=''>Seleccione una negociación</MenuItem>
              {deals.map(d => (
                <MenuItem key={d.number} value={d.number}>
                  #{d.number} — {d.clientProspectName}
                </MenuItem>
              ))}
            </CustomTextField>

            {deals.length === 0 && (
              <Typography variant='caption' color='text.secondary' className='mt-1'>
                No hay negociaciones con cierre en la vista actual del calendario.
              </Typography>
            )}
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              required
              label='Nombre'
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              disabled={loading}
            />
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              multiline
              rows={3}
              label='Comentario'
              value={comment}
              onChange={e => setComment(e.target.value)}
              disabled={loading}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              required
              type='datetime-local'
              label='Fecha inicio'
              InputLabelProps={{ shrink: true }}
              value={starDate}
              onChange={e => setStarDate(e.target.value)}
              disabled={loading}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              required
              type='datetime-local'
              label='Fecha fin'
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              disabled={loading}
            />
          </Grid>

          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              multiline
              rows={3}
              label='Conclusión'
              placeholder='Llenar después de realizada la presentación'
              value={conclusion}
              onChange={e => setConclusion(e.target.value)}
              disabled={loading}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant='tonal' color='secondary' disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} variant='contained' disabled={loading}>
          {loading ? 'Guardando...' : 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AgendarPresentacionDialog
