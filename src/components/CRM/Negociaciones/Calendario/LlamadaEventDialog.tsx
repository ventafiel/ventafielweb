'use client'

import { useState } from 'react'
import Swal from 'sweetalert2'

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Rating,
  Stack,
  Typography
} from '@mui/material'

import CustomTextField from '@core/components/mui/TextField'
import { limpiarHtml } from '@/components/CRM/Funciones/Funciones'
import {
  MOTIVOS_NO_REALIZADA,
  NIVELES_INTERES,
  RESULTADOS,
  SIGUIENTES_ACCIONES,
  type ActivityStatus
} from '@/components/Negotiations/kanban/Dialogs/activityOptions'
import { formatOffsetIso, scheduleDates } from '@/components/Negotiations/kanban/Dialogs/scheduleActivity'
import { deleteAgenda, editAgenda } from '@/libs/CRMApi/AgendaCalendarApi'
import type { AgendaEditPayload } from '@/libs/CRMApi/AgendaCalendarApi'
import { createDealInteraction } from '@/libs/CRMApi/InteractionsApi'
import { createNextAction } from '@/libs/CRMApi/NextActionApi'

import { ActivityNotesContent } from './ActividadEventDialog'
import { parseCalendarDate } from './calendarActivities'
import type { CalendarActivity } from './calendarActivities'

type Props = {
  activity: CalendarActivity
  overdue: boolean
  status: string
  onClose: () => void

  /** Se llama después de editar o eliminar la actividad para refrescar el calendario. */
  onUpdated?: () => void
}

const iconBox = (size: number, radius = '10px') => ({
  width: size,
  height: size,
  borderRadius: radius,
  backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
  color: 'var(--mui-palette-primary-main)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0
})

const panelStyle = {
  borderRadius: '12px',
  border: '1px solid var(--mui-palette-divider)',
  backgroundColor: 'var(--mui-palette-background-paper)'
}

const softPanel = {
  ...panelStyle,
  backgroundColor: 'var(--mui-palette-action-hover)'
}

const fieldLabel = (text: string, required = false) => (
  <>
    {text}
    {required && (
      <Box component='span' sx={{ color: 'error.main', ml: 0.5 }}>
        *
      </Box>
    )}
  </>
)

const startIcon = (icon: string) => ({
  startAdornment: (
    <InputAdornment position='start'>
      <i className={`${icon} text-xl`} style={{ color: 'var(--mui-palette-primary-main)' }} />
    </InputAdornment>
  )
})

const selectPlaceholder = (text: string) => (
  <Typography component='span' color='text.disabled'>
    {text}
  </Typography>
)

const pad = (n: number) => String(n).padStart(2, '0')
const toDateInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toTimeInput = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
const formatDate = (value?: string) => (value ? parseCalendarDate(value).toLocaleString('es-DO') : '')

const statusColor = (status: string) =>
  status === 'Vencida' ? 'error' : status === 'Realizada' ? 'success' : status === 'Cancelada' ? 'secondary' : 'warning'

const ESTADOS_VALIDOS: ActivityStatus[] = ['realizada', 'reprogramar', 'no-realizada']

// SweetAlert debe quedar por encima del diálogo de MUI.
const swalOnTop = { didOpen: () => Swal.getContainer()?.style.setProperty('z-index', '20000') }

const pick = (record: Record<string, any>, ...keys: string[]) => {
  for (const key of keys) if (record[key] !== undefined && record[key] !== null) return record[key]

  return undefined
}

/**
 * Detalle de una llamada del calendario con el formulario para registrar su resultado.
 * Guarda con Calendar/edit y elimina con Calendar/delete (MagyNet).
 */
const LlamadaEventDialog = ({ activity, overdue, status, onClose, onUpdated }: Props) => {
  const startDate = parseCalendarDate(activity.start)
  const record = activity.agendaRecord || {}
  const editable = !!activity.agendaId

  // Si la llamada ya tiene un resultado guardado, el formulario inicia con esos datos.
  const savedStatus = pick(record, 'ActivityStatus', 'activityStatus')
  const savedNextDate = pick(record, 'NextActionDate', 'nextActionDate')
  const nextDate = savedNextDate ? new Date(savedNextDate) : null
  const durationMinutes = activity.end
    ? Math.round((parseCalendarDate(activity.end).getTime() - startDate.getTime()) / 60000)
    : 30

  const [estado, setEstado] = useState<ActivityStatus>(
    ESTADOS_VALIDOS.includes(savedStatus) ? savedStatus : 'realizada'
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    resultado: String(pick(record, 'Result', 'result') ?? ''),
    nivelInteres: Number(pick(record, 'InterestLevel', 'interestLevel') ?? 0),
    conclusion: activity.conclusion || '',
    siguienteAccion: String(pick(record, 'NextAction', 'nextAction') ?? ''),
    siguienteFecha: nextDate && !Number.isNaN(nextDate.getTime()) ? toDateInput(nextDate) : '',
    siguienteHora: nextDate && !Number.isNaN(nextDate.getTime()) ? toTimeInput(nextDate) : '',
    nuevaFecha: toDateInput(startDate),
    nuevaHora: activity.allDay ? '10:00' : toTimeInput(startDate),
    duracion: [15, 30, 45, 60, 90, 120].includes(durationMinutes) ? durationMinutes : 30,
    motivoReprogramacion: String(pick(record, 'RescheduleReason', 'rescheduleReason') ?? ''),
    motivoNoRealizada: String(pick(record, 'NotDoneReason', 'notDoneReason') ?? ''),
    comentarioNoRealizada: String(pick(record, 'NotDoneComment', 'notDoneComment') ?? '')
  })

  const setField = <K extends keyof typeof form>(field: K, value: (typeof form)[K]) =>
    setForm(prev => ({ ...prev, [field]: value }))

  // Conserva los datos actuales de la agenda y agrega los del resultado según el estado elegido.
  const buildPayload = (): AgendaEditPayload => {
    const end = activity.end ? parseCalendarDate(activity.end) : new Date(startDate.getTime() + 30 * 60000)

    const base: AgendaEditPayload = {
      Id: activity.agendaId as number,
      CalendarioID: pick(record, 'CalendarioID', 'calendarioID', 'CalendarioId') ?? null,
      Title: pick(record, 'Title', 'title', 'AppoimentTitle') ?? activity.subject ?? 'Llamada de seguimiento',
      Description: pick(record, 'Description', 'description') ?? activity.description ?? '',
      AllDay: activity.allDay,
      StarDate: formatOffsetIso(startDate),
      StartTime: pick(record, 'StartTime', 'startTime') ?? null,
      EndDate: formatOffsetIso(end),
      EndTime: pick(record, 'EndTime', 'endTime') ?? null,
      DateTime: pick(record, 'DateTime', 'dateTime') ?? formatOffsetIso(startDate),
      Color: pick(record, 'Color', 'color') ?? '#7367F0',
      clientCode: pick(record, 'clientCode', 'ClientCode') ?? '',
      AgendaType: Number(pick(record, 'AgendaType', 'agendaType') ?? 3) || 3,
      DealId: activity.dealId ?? null,
      ActivityStatus: estado,
      IsClose: false
    }

    if (estado === 'realizada') {
      if (!form.resultado) throw new Error('Seleccione el resultado de la llamada.')
      if (!form.conclusion.trim()) throw new Error('Escriba la conclusión de la llamada.')

      let nextActionDate: string | null = null

      if (form.siguienteAccion && form.siguienteAccion !== 'ninguna') {
        if (!form.siguienteFecha || !form.siguienteHora)
          throw new Error('Indique la fecha y hora de la siguiente acción.')
        nextActionDate = formatOffsetIso(new Date(`${form.siguienteFecha}T${form.siguienteHora}`))
      }

      return {
        ...base,
        IsClose: true,
        Result: form.resultado,
        InterestLevel: form.nivelInteres || null,
        Conclusion: form.conclusion.trim(),
        NextAction: form.siguienteAccion || null,
        NextActionDate: nextActionDate
      }
    }

    if (estado === 'reprogramar') {
      const { start: newStart, end: newEnd } = scheduleDates(form.nuevaFecha, form.nuevaHora, form.duracion, false)

      return {
        ...base,
        AllDay: false,
        StarDate: formatOffsetIso(newStart),
        EndDate: formatOffsetIso(newEnd),
        DateTime: formatOffsetIso(newStart),
        StartTime: base.StartTime ? toTimeInput(newStart) : base.StartTime,
        EndTime: base.EndTime ? toTimeInput(newEnd) : base.EndTime,
        RescheduleReason: form.motivoReprogramacion.trim() || null
      }
    }

    if (!form.motivoNoRealizada) throw new Error('Seleccione el motivo por el que no se realizó la llamada.')

    return {
      ...base,
      NotDoneReason: form.motivoNoRealizada,
      NotDoneComment: form.comentarioNoRealizada.trim() || null
    }
  }

  const handleSave = async () => {
    if (saving || !editable) return
    setError('')

    const warnings: string[] = []

    try {
      const payload = buildPayload()

      setSaving(true)
      await editAgenda(payload)

      if (estado === 'realizada') {
        // Al marcar la llamada como realizada se registra su interacción en la negociación.
        // Si ya estaba realizada no se crea otra, para no duplicarla al volver a guardar.
        if (savedStatus !== 'realizada') {
          try {
            if (!activity.dealId) throw new Error('La llamada no está vinculada a una negociación.')
            await createDealInteraction({
              dealId: activity.dealId,
              subject: payload.Title,
              conclusion: payload.Conclusion || ''
            })
          } catch (cause) {
            warnings.push(
              `No se pudo registrar la interacción: ${cause instanceof Error ? cause.message : 'error desconocido'}`
            )
          }
        }

        // La siguiente acción solo se crea si es nueva o cambió respecto a lo guardado.
        const nextActionChanged =
          savedStatus !== 'realizada' ||
          payload.NextAction !== (pick(record, 'NextAction', 'nextAction') ?? null) ||
          (payload.NextActionDate ? new Date(payload.NextActionDate).getTime() : null) !==
            (savedNextDate ? new Date(savedNextDate).getTime() : null)

        if (payload.NextAction && payload.NextAction !== 'ninguna' && payload.NextActionDate && nextActionChanged) {
          try {
            if (!activity.dealId) throw new Error('La llamada no está vinculada a una negociación.')
            await createNextAction({
              action: payload.NextAction,
              dealId: activity.dealId,
              date: new Date(payload.NextActionDate),
              notes: payload.Conclusion || ''
            })
          } catch (cause) {
            warnings.push(
              `No se pudo crear la siguiente acción: ${cause instanceof Error ? cause.message : 'error desconocido'}`
            )
          }
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar la llamada.')

      return
    } finally {
      setSaving(false)
    }

    onClose()

    if (warnings.length) {
      void Swal.fire({
        icon: 'warning',
        title: 'Llamada actualizada',
        text: `El resultado se guardó, pero hubo problemas. ${warnings.join(' ')}`,
        confirmButtonText: 'Aceptar',
        ...swalOnTop
      })
      onUpdated?.()

      return
    }

    void Swal.fire({
      icon: 'success',
      title: estado === 'reprogramar' ? 'Llamada reprogramada correctamente' : 'Llamada actualizada correctamente',
      text:
        estado === 'reprogramar'
          ? 'La nueva fecha se guardó en el calendario.'
          : 'El resultado de la llamada se guardó en la negociación.',
      confirmButtonText: 'Aceptar',
      ...swalOnTop
    })
    onUpdated?.()
  }

  const handleDelete = async () => {
    if (saving || !activity.agendaId) return

    const confirmation = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar esta llamada?',
      text: 'La actividad se eliminará del calendario. Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#EA5455',
      reverseButtons: true,
      ...swalOnTop
    })

    if (!confirmation.isConfirmed) return

    setError('')
    setSaving(true)

    try {
      await deleteAgenda(activity.agendaId)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo eliminar la llamada.')

      return
    } finally {
      setSaving(false)
    }

    onClose()
    void Swal.fire({
      icon: 'success',
      title: 'Llamada eliminada',
      text: 'La actividad se eliminó del calendario.',
      confirmButtonText: 'Aceptar',
      ...swalOnTop
    })
    onUpdated?.()
  }

  const description = limpiarHtml(activity.description ?? '') ?? ''

  const infoItems = [
    { icon: 'tabler-heart-handshake', label: 'Negociación', value: activity.dealId ? `#${activity.dealId}` : '—' },
    { icon: 'tabler-building', label: 'Cliente / Prospecto', value: activity.title || '—' },
    { icon: 'tabler-target-arrow', label: 'Objetivo', value: activity.subject || 'Sin definir' }
  ]

  const detailItems = [
    { label: 'Inicio', value: formatDate(activity.start) },
    { label: 'Fin / Fecha límite', value: formatDate(activity.end || activity.dueAt) },
    { label: 'Vendedor', value: activity.sellerName },
    { label: 'Responsable / Creador', value: activity.responsibleName },
    { label: 'Estado registrado', value: activity.status }
  ].filter(item => item.value)

  const ESTADOS: { value: ActivityStatus; label: string; icon: string; color: string }[] = [
    {
      value: 'realizada',
      label: 'Llamada realizada',
      icon: 'tabler-circle-check-filled',
      color: 'var(--mui-palette-success-main)'
    },
    {
      value: 'reprogramar',
      label: 'Reprogramar llamada',
      icon: 'tabler-calendar-event',
      color: 'var(--mui-palette-primary-main)'
    },
    { value: 'no-realizada', label: 'No realizada', icon: 'tabler-circle-x-filled', color: 'var(--mui-palette-error-main)' }
  ]

  const panelTitle =
    estado === 'realizada' ? 'Resultado de la llamada' : estado === 'reprogramar' ? 'Reprogramar llamada' : 'Llamada no realizada'

  // ---------- Secciones del panel derecho ----------

  const renderRealizada = () => (
    <>
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={7}>
          <CustomTextField
            select
            fullWidth
            label={fieldLabel('Resultado', true)}
            value={form.resultado}
            onChange={e => setField('resultado', e.target.value)}
            SelectProps={{
              displayEmpty: true,
              renderValue: (selected: unknown) => {
                const r = RESULTADOS.find(x => x.value === selected)

                if (!r) return selectPlaceholder('Selecciona un resultado')

                return (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <i className={`${r.icon} text-xl`} style={{ color: 'var(--mui-palette-primary-main)' }} />
                    {r.label}
                  </Box>
                )
              }
            }}
          >
            {RESULTADOS.map(r => (
              <MenuItem key={r.value} value={r.value} sx={{ gap: 1.5 }}>
                <i className={`${r.icon} text-xl`} />
                {r.label}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        <Grid item xs={12} sm={5}>
          <Typography variant='body2' sx={{ mb: 1, fontSize: '13px' }}>
            Nivel de interés
          </Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              px: 1.5,
              height: 38,
              borderRadius: '8px',
              backgroundColor: form.nivelInteres
                ? 'var(--mui-palette-success-lightOpacity)'
                : 'var(--mui-palette-action-hover)'
            }}
          >
            <Rating
              value={form.nivelInteres}
              onChange={(_, v) => setField('nivelInteres', v ?? 0)}
              sx={{ '& .MuiRating-iconFilled': { color: 'success.main' } }}
            />
            <Typography
              variant='body2'
              sx={{ fontWeight: 700, color: form.nivelInteres ? 'success.main' : 'text.disabled', pr: 1 }}
            >
              {NIVELES_INTERES[form.nivelInteres] || 'Sin calificar'}
            </Typography>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <CustomTextField
            fullWidth
            multiline
            rows={3}
            label={fieldLabel('Conclusión', true)}
            placeholder='Describe el resultado de la llamada...'
            value={form.conclusion}
            onChange={e => setField('conclusion', e.target.value)}
          />
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, p: 2.5, borderRadius: '12px', backgroundColor: 'var(--mui-palette-primary-lighterOpacity)' }}>
        <Grid container spacing={2} alignItems='flex-end'>
          <Grid item xs={12} sm={5}>
            <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1.5 }}>
              Siguiente acción
            </Typography>
            <CustomTextField
              select
              fullWidth
              value={form.siguienteAccion}
              onChange={e => setField('siguienteAccion', e.target.value)}
              SelectProps={{
                displayEmpty: true,
                renderValue: (selected: unknown) =>
                  SIGUIENTES_ACCIONES.find(a => a.value === selected)?.label || selectPlaceholder('Selecciona una acción')
              }}
              InputProps={startIcon('tabler-calendar-event')}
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
              label={fieldLabel('Fecha', true)}
              value={form.siguienteFecha}
              onChange={e => setField('siguienteFecha', e.target.value)}
              disabled={form.siguienteAccion === 'ninguna'}
              InputProps={startIcon('tabler-calendar')}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <CustomTextField
              fullWidth
              type='time'
              label={fieldLabel('Hora', true)}
              value={form.siguienteHora}
              onChange={e => setField('siguienteHora', e.target.value)}
              disabled={form.siguienteAccion === 'ninguna'}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  )

  const renderReprogramar = () => (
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
        <CustomTextField
          select
          fullWidth
          label='Duración'
          value={form.duracion}
          onChange={e => setField('duracion', Number(e.target.value))}
        >
          {[15, 30, 45, 60, 90, 120].map(minutes => (
            <MenuItem key={minutes} value={minutes}>
              {minutes < 60 ? `${minutes} min` : `${minutes / 60} h`}
            </MenuItem>
          ))}
        </CustomTextField>
      </Grid>
      <Grid item xs={12}>
        <CustomTextField
          fullWidth
          multiline
          rows={3}
          label='Motivo de la reprogramación'
          placeholder='¿Por qué se reprograma la llamada?'
          value={form.motivoReprogramacion}
          onChange={e => setField('motivoReprogramacion', e.target.value)}
        />
      </Grid>
    </Grid>
  )

  const renderNoRealizada = () => (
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
  )

  return (
    <Dialog
      open
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth='md'
      aria-labelledby='llamada-event-dialog-title'
      PaperProps={{ sx: { borderRadius: '16px' } }}
    >
      {/* Encabezado */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 3, md: 4 },
          pt: 3.5,
          pb: 2.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
          <Box sx={iconBox(52, '12px')}>
            <i className='tabler-phone text-[26px]' />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Typography
                component='h2'
                variant='h4'
                id='llamada-event-dialog-title'
                sx={{ fontWeight: 700, lineHeight: 1.3 }}
              >
                {activity.subject || 'Llamada de seguimiento'}
              </Typography>
              <Chip
                size='small'
                color={statusColor(status)}
                variant='tonal'
                icon={overdue ? <i className='tabler-alert-triangle text-base' /> : undefined}
                label={status}
                sx={{ fontWeight: 600 }}
              />
            </Box>
            <Typography variant='body2' color='text.secondary'>
              Registra el resultado o reprograma la llamada.
            </Typography>
          </Box>
        </Box>
        <IconButton aria-label='Cerrar' size='small' disabled={saving} onClick={onClose}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: { xs: 3, md: 4 }, pb: 3 }}>
        {/* Resumen */}
        <Box
          sx={{
            ...softPanel,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            mb: 3
          }}
        >
          {infoItems.map((item, index) => (
            <Box
              key={item.label}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                px: 3,
                py: 2,
                minWidth: 0,
                borderLeft: { xs: 'none', sm: index > 0 ? '1px solid var(--mui-palette-divider)' : 'none' },
                borderTop: { xs: index > 0 ? '1px solid var(--mui-palette-divider)' : 'none', sm: 'none' }
              }}
            >
              <Box sx={iconBox(40)}>
                <i className={`${item.icon} text-[22px]`} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant='caption' color='text.secondary'>
                  {item.label}
                </Typography>
                <Typography variant='subtitle1' sx={{ fontWeight: 700 }} noWrap title={item.value}>
                  {item.value}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>

        {(!editable || error) && (
          <Stack spacing={2} sx={{ mb: 3 }}>
            {!editable && (
              <Alert severity='info'>
                Esta llamada proviene de una interacción registrada y no tiene una actividad de agenda asociada, por lo
                que no se puede editar ni eliminar desde el calendario.
              </Alert>
            )}
            {error && (
              <Alert severity='error' role='alert'>
                {error}
              </Alert>
            )}
          </Stack>
        )}

        <Grid container spacing={3}>
          {/* Columna izquierda */}
          <Grid item xs={12} md={4}>
            <Stack spacing={3}>
              <Box sx={{ ...softPanel, p: 1.5 }}>
                <Stack spacing={0.5} role='radiogroup' aria-label='Estado de la llamada'>
                  {ESTADOS.map(option => {
                    const selected = estado === option.value

                    const select = () => setEstado(option.value)

                    return (
                      <Box
                        key={option.value}
                        role='radio'
                        aria-checked={selected}
                        tabIndex={0}
                        onClick={select}
                        onKeyDown={e => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            select()
                          }
                        }}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          px: 1.5,
                          py: 1.25,
                          borderRadius: '10px',
                          cursor: 'pointer',
                          border: '1px solid',
                          borderColor: selected ? 'primary.main' : 'transparent',
                          backgroundColor: selected ? 'var(--mui-palette-primary-lightOpacity)' : 'transparent',
                          transition: 'all .15s ease',
                          '&:hover': { backgroundColor: 'var(--mui-palette-primary-lighterOpacity)' }
                        }}
                      >
                        <i
                          className={`${selected ? 'tabler-circle-check-filled' : 'tabler-circle'} text-xl`}
                          style={{
                            color: selected ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-text-disabled)'
                          }}
                        />
                        <i className={`${option.icon} text-xl`} style={{ color: option.color }} />
                        <Typography sx={{ fontWeight: selected ? 600 : 500 }}>{option.label}</Typography>
                      </Box>
                    )
                  })}
                </Stack>
              </Box>

              {overdue && (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: '12px',
                    backgroundColor: 'var(--mui-palette-error-lighterOpacity)',
                    display: 'flex',
                    gap: 1.5
                  }}
                >
                  <i
                    className='tabler-alert-circle-filled text-xl'
                    style={{ color: 'var(--mui-palette-error-main)', flexShrink: 0 }}
                  />
                  <Box>
                    <Typography sx={{ fontWeight: 600, color: 'error.main' }}>Actividad vencida</Typography>
                    <Typography variant='body2' color='text.secondary'>
                      La fecha y hora de la llamada ya pasó. Registra el resultado o reprograma la actividad.
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* Detalle registrado de la actividad */}
              {detailItems.length > 0 && (
                <Box sx={{ ...softPanel, p: 2.5 }}>
                  <Stack spacing={1.5}>
                    {detailItems.map(item => (
                      <Box key={item.label}>
                        <Typography variant='caption' color='text.secondary'>
                          {item.label}
                        </Typography>
                        <Typography variant='body2' sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                          {item.value}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
          </Grid>

          {/* Columna derecha */}
          <Grid item xs={12} md={8}>
            <Box sx={{ ...panelStyle, p: 3 }}>
              <Typography variant='h6' sx={{ fontWeight: 700, mb: 2.5 }}>
                {panelTitle}
              </Typography>

              {estado === 'realizada' && renderRealizada()}
              {estado === 'reprogramar' && renderReprogramar()}
              {estado === 'no-realizada' && renderNoRealizada()}

              {description && (
                <Box sx={{ mt: 3 }}>
                  <Typography
                    component='div'
                    variant='body2'
                    color='text.secondary'
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}
                  >
                    <i className='tabler-notes' aria-hidden />
                    Descripción
                  </Typography>
                  <Box sx={{ ...softPanel, px: 2.5, py: 1 }}>
                    <ActivityNotesContent value={description} />
                  </Box>
                </Box>
              )}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      {/* Pie */}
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
          onClick={handleDelete}
          disabled={saving || !editable}
          variant='outlined'
          color='secondary'
          startIcon={<i className='tabler-trash' style={{ color: 'var(--mui-palette-error-main)' }} />}
          sx={{ fontWeight: 600 }}
        >
          Eliminar actividad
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
            onClick={handleSave}
            disabled={saving || !editable}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='tabler-check' />}
            sx={{ minWidth: 140, fontWeight: 600 }}
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default LlamadaEventDialog
