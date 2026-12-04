'use client'

import { useEffect, useState } from 'react'

import Swal from 'sweetalert2'

import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, Grid, MenuItem, Stack } from '@mui/material'

import CustomTextField from '@core/components/mui/TextField'
import { ActualizarConclusionPresentacion, GetPresentacionResultado } from '@/libs/CRMApi/NegotiationsRequests'
import { createNextAction } from '@/libs/CRMApi/NextActionApi'
import type { PresentacionCalendarDTO } from '@/libs/CRMApi/PresentacionesCalendarApi'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import { limpiarHtml } from '@/components/CRM/Funciones/Funciones'
import {
  MOTIVOS_NO_REALIZADA,
  RECORDATORIOS,
  RESULTADOS_PRESENTACION,
  SIGUIENTES_ACCIONES
} from '@/components/Negotiations/kanban/Dialogs/activityOptions'

import {
  DetailList,
  DialogHeader,
  DurationField,
  InfoStrip,
  InterestField,
  RichTextField,
  SectionCard,
  StatusStepper,
  combineDateTime,
  fieldLabel,
  formatDisplayDate,
  hasRealDate,
  selectPlaceholder,
  startIcon,
  swalOnTop,
  toDateInput,
  toLocalDateTime,
  toTimeInput
} from './presentationDialogParts'
import type { StatusOption } from './presentationDialogParts'

type Props = {
  open: boolean
  onClose: () => void
  presentacion: PresentacionCalendarDTO | null
  deals: SupervidorNegociacionDTO[]
  onUpdated?: () => void

  /** Acción del botón "Ver historial de actividades". */
  onViewHistory?: () => void
}

type Estado = 'realizada' | 'no-realizada' | 'reprogramada'

/** Registro guardado en ActivityTrackings (GetPresentacionResultado). */
type PresentacionResultado = {
  Conclusion?: string | null
  StarDate?: string | null
  EndDate?: string | null
  Status?: string | null
  Result?: string | null
  InterestLevel?: number | null
  NextAction?: string | null
  NextActionDate?: string | null
  Reminder?: string | null
  NotDoneReason?: string | null
  NotDoneComment?: string | null
  RescheduleReason?: string | null
}

/** Cuerpo de ActualizarConclusionPresentacion. */
type ActualizarPresentacionPayload = {
  activityTrackingId: number
  conclusion: string
  starDate: string | null
  endDate: string | null
  status: Estado
  result: string | null
  interestLevel: number | null
  nextAction: string | null
  nextActionDate: string | null
  reminder: string | null
  notDoneReason: string | null
  notDoneComment: string | null
  rescheduleReason: string | null
}

const isEstado = (value?: string | null): value is Estado =>
  value === 'realizada' || value === 'no-realizada' || value === 'reprogramada'

/** CRM_API responde en camelCase y MagyNet en PascalCase: se aceptan ambos. */
const normalizeResultado = (raw: Record<string, any>): PresentacionResultado => {
  const pick = (key: string) => raw[key] ?? raw[key.charAt(0).toLowerCase() + key.slice(1)] ?? null

  const interest = pick('InterestLevel')

  return {
    Conclusion: pick('Conclusion'),
    StarDate: pick('StarDate'),
    EndDate: pick('EndDate'),
    Status: pick('Status'),
    Result: pick('Result'),
    InterestLevel: interest == null ? null : Number(interest),
    NextAction: pick('NextAction'),
    NextActionDate: pick('NextActionDate'),
    Reminder: pick('Reminder'),
    NotDoneReason: pick('NotDoneReason'),
    NotDoneComment: pick('NotDoneComment'),
    RescheduleReason: pick('RescheduleReason')
  }
}

const dateOrNull = (value?: string | null) => (hasRealDate(value) ? new Date(value as string) : null)

const ESTADOS: StatusOption<Estado>[] = [
  {
    value: 'realizada',
    label: 'Presentación realizada',
    icon: 'tabler-circle-check-filled',
    color: 'var(--mui-palette-success-main)'
  },
  { value: 'no-realizada', label: 'No realizada', icon: 'tabler-circle-x-filled', color: 'var(--mui-palette-error-main)' },
  { value: 'reprogramada', label: 'Reprogramada', icon: 'tabler-calendar-event', color: 'var(--mui-palette-primary-main)' }
]

const STEPS: Record<Estado, string[]> = {
  realizada: ['Conclusión y resultado', 'Próximos pasos'],
  'no-realizada': ['Motivo', 'Próximos pasos'],
  reprogramada: ['Nueva fecha', 'Motivo']
}

const createForm = (presentacion: PresentacionCalendarDTO | null, saved?: PresentacionResultado | null) => {
  const start = dateOrNull(saved?.StarDate) ?? dateOrNull(presentacion?.StarDate) ?? new Date()
  const end = dateOrNull(saved?.EndDate) ?? dateOrNull(presentacion?.EndDate)
  const minutes = end ? Math.round((end.getTime() - start.getTime()) / 60000) : 0
  const followUp = dateOrNull(saved?.NextActionDate)

  return {
    fecha: toDateInput(start),
    hora: toTimeInput(start),
    duracion: [15, 30, 45, 60, 90, 120].includes(minutes) ? minutes : 45,
    resultado: saved?.Result ?? '',
    nivelInteres: Number(saved?.InterestLevel ?? 0),
    conclusion: saved?.Conclusion ?? presentacion?.Conclusion ?? '',
    siguienteAccion: saved?.NextAction ?? '',
    fechaSeguimiento: followUp ? toDateInput(followUp) : '',
    recordatorio: saved?.Reminder || '1d',
    motivoNoRealizada: saved?.NotDoneReason ?? '',
    comentarioNoRealizada: saved?.NotDoneComment ?? '',
    nuevaFecha: toDateInput(start),
    nuevaHora: toTimeInput(start),
    motivoReprogramacion: saved?.RescheduleReason ?? ''
  }
}

const PresentacionEventDialog = ({ open, onClose, presentacion, deals, onUpdated, onViewHistory }: Props) => {
  const [estado, setEstado] = useState<Estado>('realizada')
  const [form, setForm] = useState(() => createForm(presentacion))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState<PresentacionResultado | null>(null)
  const [loadingSaved, setLoadingSaved] = useState(false)

  // El editor se vuelve a montar en cada apertura para cargar la conclusión guardada.
  const [editorKey, setEditorKey] = useState(0)

  useEffect(() => {
    if (!open || !presentacion) return

    let cancelled = false

    setEstado('realizada')
    setForm(createForm(presentacion))
    setSaved(null)
    setError('')
    setEditorKey(key => key + 1)

    if (presentacion.Id == null) return

    // Carga lo último guardado (estado, resultado, motivos…) para continuar desde ahí.
    setLoadingSaved(true)
    GetPresentacionResultado(presentacion.Id)
      .then((raw: Record<string, any> | null) => {
        if (cancelled) return

        if (!raw) throw new Error('No se encontró el registro guardado de la presentación.')

        const record = normalizeResultado(raw)
        setSaved(record)
        setEstado(isEstado(record.Status) ? record.Status : 'realizada')
        setForm(createForm(presentacion, record))
        setEditorKey(key => key + 1)
      })
      .catch((cause: unknown) => {
        if (!cancelled)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar el resultado guardado de la presentación.')
      })
      .finally(() => {
        if (!cancelled) setLoadingSaved(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, presentacion])

  if (!presentacion) return null

  const setField = <K extends keyof ReturnType<typeof createForm>>(
    field: K,
    value: ReturnType<typeof createForm>[K]
  ) => setForm(prev => ({ ...prev, [field]: value }))

  // ---------- Datos de la presentación (se conservan los del diálogo anterior) ----------

  const startDate = dateOrNull(saved?.StarDate) ?? dateOrNull(presentacion.StarDate)
  const scheduled = !!startDate
  const savedStatus = isEstado(saved?.Status) ? saved?.Status : undefined
  const hasConclusion = !!(saved?.Conclusion ?? presentacion.Conclusion)?.trim()
  const closed = savedStatus === 'realizada' || savedStatus === 'no-realizada' || (!savedStatus && hasConclusion)
  const pendingUpdate = !!startDate && startDate.getTime() < Date.now() && !closed
  const editable = presentacion.Id != null

  const createdAtValid = presentacion.CreatedAt && !isNaN(new Date(presentacion.CreatedAt).getTime())
  const createdAt = createdAtValid ? new Date(presentacion.CreatedAt as string).toLocaleDateString('es') : '-'

  const createdAtTime = createdAtValid
    ? new Date(presentacion.CreatedAt as string).toLocaleTimeString('es', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    : '-'

  const cliente = presentacion.ContactName || presentacion.CompanyName || '-'
  const vendedor = presentacion.SellerName || presentacion.SupportSellerId || '-'
  const deal = presentacion.DealsId != null ? deals.find(d => d.number === presentacion.DealsId) : undefined
  const negociacion = deal?.description || presentacion.NameDeals || 'Sin negociación enlazada'
  const descripcion = presentacion.CompanyName || presentacion.NameDeals || presentacion.Description || ''
  const amount = Number(presentacion.QuantityA ?? 0)

  const currentStatus =
    savedStatus === 'no-realizada'
      ? { label: 'No realizada', color: 'error' as const, icon: 'tabler-circle-x' }
      : savedStatus === 'reprogramada'
        ? { label: 'Reprogramada', color: 'info' as const, icon: 'tabler-calendar-event' }
        : closed
          ? { label: 'Realizada', color: 'success' as const, icon: 'tabler-circle-check' }
          : scheduled
      ? { label: 'Pendiente', color: 'warning' as const, icon: 'tabler-clock' }
      : { label: 'Sin fecha', color: 'secondary' as const, icon: 'tabler-calendar-off' }

  // ---------- Guardado ----------

  const save = async () => {
    if (!presentacion.Id || saving) return
    setError('')

    let nextAction: { action: string; date: Date } | null = null

    // Lo que ya estaba guardado se conserva cuando el estado elegido no lo modifica.
    const savedConclusion = saved?.Conclusion ?? presentacion.Conclusion ?? ''
    const savedEnd = dateOrNull(saved?.EndDate) ?? dateOrNull(presentacion.EndDate)

    const base: ActualizarPresentacionPayload = {
      activityTrackingId: presentacion.Id,
      conclusion: savedConclusion,
      starDate: startDate ? toLocalDateTime(startDate) : null,
      endDate: savedEnd ? toLocalDateTime(savedEnd) : null,
      status: estado,
      result: null,
      interestLevel: null,
      nextAction: null,
      nextActionDate: null,
      reminder: form.recordatorio || null,
      notDoneReason: null,
      notDoneComment: null,
      rescheduleReason: null
    }

    let request: ActualizarPresentacionPayload

    try {
      if (estado === 'no-realizada') {
        if (!form.motivoNoRealizada) throw new Error('Seleccione el motivo por el que no se realizó la presentación.')

        request = {
          ...base,
          notDoneReason: form.motivoNoRealizada,
          notDoneComment: form.comentarioNoRealizada.trim() || null
        }
      } else if (estado === 'reprogramada') {
        const start = combineDateTime(form.nuevaFecha, form.nuevaHora)

        if (!start) throw new Error('Seleccione la nueva fecha y hora de la presentación.')
        const end = new Date(start.getTime() + form.duracion * 60000)

        request = {
          ...base,
          starDate: toLocalDateTime(start),
          endDate: toLocalDateTime(end),
          rescheduleReason: form.motivoReprogramacion.trim() || null
        }
      } else {
        const start = combineDateTime(form.fecha, form.hora)

        if (!start) throw new Error('Seleccione la fecha y hora real de la presentación.')
        if (!form.resultado) throw new Error('Seleccione el resultado de la presentación.')
        if (!form.conclusion.replace(/<[^>]+>/g, '').trim()) throw new Error('Escriba las conclusiones.')
        if (!form.siguienteAccion) throw new Error('Seleccione la siguiente acción.')

        let followUp: Date | null = null

        if (form.siguienteAccion !== 'ninguna') {
          followUp = combineDateTime(form.fechaSeguimiento, '09:00')

          if (!followUp) throw new Error('Seleccione la fecha de seguimiento.')

          // Solo se crea si la acción o su fecha cambiaron respecto a lo guardado, para no duplicarla.
          const savedFollowUp = dateOrNull(saved?.NextActionDate)

          const unchanged =
            saved?.NextAction === form.siguienteAccion &&
            !!savedFollowUp &&
            toDateInput(savedFollowUp) === form.fechaSeguimiento

          const legacyRecorded = !saved?.Status && hasConclusion

          if (!unchanged && !legacyRecorded) nextAction = { action: form.siguienteAccion, date: followUp }
        }

        const end = new Date(start.getTime() + form.duracion * 60000)

        request = {
          ...base,
          conclusion: form.conclusion,
          starDate: toLocalDateTime(start),
          endDate: toLocalDateTime(end),
          result: form.resultado,
          interestLevel: form.nivelInteres || null,
          nextAction: form.siguienteAccion,
          nextActionDate: followUp ? toLocalDateTime(followUp) : null
        }
      }

      setSaving(true)
      await ActualizarConclusionPresentacion(request)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar la presentación.')
      setSaving(false)

      return
    }

    let warning = ''

    if (nextAction && presentacion.DealsId) {
      try {
        await createNextAction({
          action: nextAction.action,
          dealId: presentacion.DealsId,
          date: nextAction.date,
          notes: limpiarHtml(form.conclusion) ?? ''
        })
      } catch (cause) {
        warning = cause instanceof Error ? cause.message : 'No se pudo crear la siguiente acción.'
      }
    }

    setSaving(false)
    onClose()
    void Swal.fire({
      icon: warning ? 'warning' : 'success',
      title:
        estado === 'reprogramada'
          ? 'Presentación reprogramada'
          : estado === 'no-realizada'
            ? 'Presentación marcada como no realizada'
            : 'Presentación registrada',
      text: warning
        ? `La presentación se guardó, pero no se pudo crear la siguiente acción: ${warning}`
        : estado === 'reprogramada'
          ? 'La nueva fecha se guardó correctamente.'
          : estado === 'no-realizada'
            ? 'El motivo se guardó correctamente.'
            : 'La conclusión y el resultado se guardaron correctamente.',
      confirmButtonText: 'Aceptar',
      ...swalOnTop
    })
    onUpdated?.()
  }

  // ---------- Secciones ----------

  const renderRealizada = () => (
    <>
      <SectionCard title='1. Detalle de la presentación'>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={5}>
            <CustomTextField
              fullWidth
              type='date'
              label={fieldLabel('Fecha real de presentación', true)}
              value={form.fecha}
              onChange={e => setField('fecha', e.target.value)}
              InputProps={startIcon('tabler-calendar')}
            />
          </Grid>
          <Grid item xs={6} sm={4}>
            <CustomTextField
              fullWidth
              type='time'
              label={fieldLabel('Hora real', true)}
              value={form.hora}
              onChange={e => setField('hora', e.target.value)}
              InputProps={startIcon('tabler-clock')}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <DurationField value={form.duracion} onChange={v => setField('duracion', v)} />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard title='2. Conclusión y resultado'>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={7}>
            <CustomTextField
              select
              fullWidth
              label={fieldLabel('Resultado de la presentación', true)}
              value={form.resultado}
              onChange={e => setField('resultado', e.target.value)}
              SelectProps={{
                displayEmpty: true,
                renderValue: (selected: unknown) => {
                  const r = RESULTADOS_PRESENTACION.find(x => x.value === selected)

                  if (!r) return selectPlaceholder('Selecciona un resultado')

                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <i className={`${r.icon} text-xl`} style={{ color: 'var(--mui-palette-success-main)' }} />
                      {r.label}
                    </Box>
                  )
                }
              }}
            >
              {RESULTADOS_PRESENTACION.map(r => (
                <MenuItem key={r.value} value={r.value} sx={{ gap: 1.5 }}>
                  <i className={`${r.icon} text-xl`} />
                  {r.label}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={12} sm={5}>
            <InterestField value={form.nivelInteres} onChange={v => setField('nivelInteres', v)} />
          </Grid>
          <Grid item xs={12}>
            <RichTextField
              key={editorKey}
              label={fieldLabel('Conclusiones', true)}
              initialValue={presentacion.Conclusion ?? ''}
              onChange={html => setField('conclusion', html)}
              placeholder='Describe los resultados y acuerdos de la presentación…'
              readOnly={saving}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard title='3. Próximos pasos'>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={5}>
            <CustomTextField
              select
              fullWidth
              label={fieldLabel('Siguiente acción', true)}
              value={form.siguienteAccion}
              onChange={e => setField('siguienteAccion', e.target.value)}
              SelectProps={{
                displayEmpty: true,
                renderValue: (selected: unknown) =>
                  SIGUIENTES_ACCIONES.find(a => a.value === selected)?.label || selectPlaceholder('Selecciona una acción')
              }}
              InputProps={startIcon('tabler-flag')}
            >
              {SIGUIENTES_ACCIONES.map(a => (
                <MenuItem key={a.value} value={a.value}>
                  {a.label}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <CustomTextField
              fullWidth
              type='date'
              label='Fecha de seguimiento'
              value={form.fechaSeguimiento}
              disabled={form.siguienteAccion === 'ninguna'}
              onChange={e => setField('fechaSeguimiento', e.target.value)}
              InputProps={startIcon('tabler-calendar')}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <CustomTextField
              select
              fullWidth
              label='Recordatorio'
              value={form.recordatorio}
              disabled={form.siguienteAccion === 'ninguna'}
              onChange={e => setField('recordatorio', e.target.value)}
              InputProps={startIcon('tabler-bell')}
            >
              {RECORDATORIOS.map(r => (
                <MenuItem key={r.value} value={r.value}>
                  {r.label}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
        </Grid>
      </SectionCard>
    </>
  )

  const renderNoRealizada = () => (
    <SectionCard title='1. Motivo'>
      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <CustomTextField
            select
            fullWidth
            label={fieldLabel('Motivo', true)}
            value={form.motivoNoRealizada}
            onChange={e => setField('motivoNoRealizada', e.target.value)}
            SelectProps={{
              displayEmpty: true,
              renderValue: (selected: unknown) =>
                MOTIVOS_NO_REALIZADA.find(m => m.value === selected)?.label || selectPlaceholder('Selecciona un motivo')
            }}
          >
            {MOTIVOS_NO_REALIZADA.map(m => (
              <MenuItem key={m.value} value={m.value}>
                {m.label}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
        <Grid item xs={12}>
          <CustomTextField
            fullWidth
            multiline
            rows={3}
            label='Comentario'
            placeholder='Agrega detalles adicionales...'
            value={form.comentarioNoRealizada}
            onChange={e => setField('comentarioNoRealizada', e.target.value)}
          />
        </Grid>
      </Grid>
    </SectionCard>
  )

  const renderReprogramada = () => (
    <>
      <SectionCard title='1. Nueva fecha'>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={5}>
            <CustomTextField
              fullWidth
              type='date'
              label={fieldLabel('Nueva fecha', true)}
              value={form.nuevaFecha}
              onChange={e => setField('nuevaFecha', e.target.value)}
              InputProps={startIcon('tabler-calendar')}
            />
          </Grid>
          <Grid item xs={6} sm={4}>
            <CustomTextField
              fullWidth
              type='time'
              label={fieldLabel('Nueva hora', true)}
              value={form.nuevaHora}
              onChange={e => setField('nuevaHora', e.target.value)}
              InputProps={startIcon('tabler-clock')}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <DurationField value={form.duracion} onChange={v => setField('duracion', v)} />
          </Grid>
        </Grid>
      </SectionCard>
      <SectionCard title='2. Motivo'>
        <CustomTextField
          fullWidth
          multiline
          rows={3}
          label='Motivo de la reprogramación'
          placeholder='¿Por qué se reprograma la presentación?'
          value={form.motivoReprogramacion}
          onChange={e => setField('motivoReprogramacion', e.target.value)}
        />
      </SectionCard>
    </>
  )

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose()}
      maxWidth='lg'
      fullWidth
      PaperProps={{ sx: { borderRadius: '16px', maxWidth: 1000 } }}
    >
      <DialogHeader
        icon='tabler-calendar-event'
        title={`Presentación #${presentacion.DealsId ?? (presentacion.ContactCode || '-')}`}
        subtitle='Registra el resultado y conclusiones de la presentación.'
        badge={
          pendingUpdate
            ? {
                label: 'Pendiente de actualizar',
                color: 'error',
                icon: 'tabler-alert-triangle',
                note: 'La fecha de la presentación ya pasó.'
              }
            : undefined
        }
        onClose={onClose}
        disabled={saving}
      />

      <DialogContent sx={{ px: { xs: 3, md: 4 }, pb: 3 }}>
        <InfoStrip
          items={[
            { icon: 'tabler-building', label: 'Cliente / Prospecto', value: cliente },
            { icon: 'tabler-heart-handshake', label: 'Negociación', value: negociacion },
            presentacion.SellerImage
              ? { avatar: presentacion.SellerImage, label: 'Vendedor', value: vendedor }
              : { icon: 'tabler-user', label: 'Vendedor', value: vendedor },
            {
              icon: 'tabler-calendar',
              label: 'Fecha y hora de presentación',
              value: startDate ? formatDisplayDate(startDate) : 'Sin fecha'
            }
          ]}
          status={currentStatus}
        />

        {(!editable || error) && (
          <Stack spacing={2} sx={{ mb: 3 }}>
            {!editable && (
              <Alert severity='info'>Esta presentación no tiene un registro de seguimiento, por lo que no se puede actualizar.</Alert>
            )}
            {error && (
              <Alert severity='error' role='alert'>
                {error}
              </Alert>
            )}
          </Stack>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Stack spacing={3}>
              <StatusStepper
                title='Estado de la presentación'
                options={ESTADOS}
                value={estado}
                onChange={setEstado}
                steps={STEPS[estado]}
                disabled={saving}
              />

              {/* Datos registrados de la presentación */}
              <Box sx={{ borderRadius: '12px', border: '1px solid var(--mui-palette-divider)', p: 2.5 }}>
                <DetailList
                  items={[
                    { label: 'Fecha de creación', value: `${createdAt} · ${createdAtTime}` },
                    { label: 'Cantidad', value: presentacion.Quantity || '-' },
                    { label: 'Monto', value: amount === 0 ? '-' : `$${amount.toLocaleString()}` },
                    ...(descripcion ? [{ label: 'Descripción', value: limpiarHtml(descripcion) }] : [])
                  ]}
                />
              </Box>
            </Stack>
          </Grid>

          <Grid item xs={12} md={8}>
            <Box component='fieldset' disabled={saving || loadingSaved || !editable} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
              <Stack spacing={2.5}>
                {estado === 'realizada' && renderRealizada()}
                {estado === 'no-realizada' && renderNoRealizada()}
                {estado === 'reprogramada' && renderReprogramada()}
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 3, md: 4 },
          py: 2.5,
          borderTop: '1px solid var(--mui-palette-divider)',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap'
        }}
      >
        <Button
          variant='outlined'
          color='secondary'
          onClick={onViewHistory}
          disabled={!onViewHistory}
          startIcon={<i className='tabler-history' />}
          sx={{ fontWeight: 600 }}
        >
          Ver historial de actividades
        </Button>
        <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto' }}>
          <Button
            variant='outlined'
            color='secondary'
            disabled={saving}
            onClick={onClose}
            sx={{ minWidth: 120, fontWeight: 600 }}
          >
            Cancelar
          </Button>
          <Button
            variant='contained'
            onClick={save}
            disabled={saving || loadingSaved || !editable}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='tabler-check' />}
            sx={{ minWidth: 170, fontWeight: 600 }}
          >
            {saving ? 'Guardando…' : 'Guardar registro'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default PresentacionEventDialog
