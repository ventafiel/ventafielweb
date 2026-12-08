'use client'

import { useEffect, useState } from 'react'

import Swal from 'sweetalert2'

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  MenuItem,
  Stack,
  Typography
} from '@mui/material'

import CustomTextField from '@core/components/mui/TextField'
import { AgendarPresentacion } from '@/libs/CRMApi/NegotiationsRequests'
import { createNextAction } from '@/libs/CRMApi/NextActionApi'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import { limpiarHtml } from '@/components/CRM/Funciones/Funciones'
import {
  RECORDATORIOS,
  RESULTADOS_PRESENTACION,
  SIGUIENTES_ACCIONES
} from '@/components/Negotiations/kanban/Dialogs/activityOptions'

import {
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
  selectPlaceholder,
  startIcon,
  swalOnTop,
  toDateInput,
  toLocalDateTime
} from './presentationDialogParts'
import type { StatusOption } from './presentationDialogParts'

type Props = {
  open: boolean
  onClose: () => void
  deals: SupervidorNegociacionDTO[]
  defaultDealId?: number
  onCreated?: () => void

  /** Acción del botón "Ver historial de actividades". */
  onViewHistory?: () => void
}

type Estado = 'programada' | 'realizada'

const ESTADOS: StatusOption<Estado>[] = [
  {
    value: 'programada',
    label: 'Programar presentación',
    icon: 'tabler-calendar-event',
    color: 'var(--mui-palette-primary-main)'
  },

  // {
  //   value: 'realizada',
  //   label: 'Presentación realizada',
  //   icon: 'tabler-circle-check-filled',
  //   color: 'var(--mui-palette-success-main)'
  // }
]

const STEPS: Record<Estado, string[]> = {
  programada: ['Comentario', 'Recordatorio'],
  realizada: ['Conclusión y resultado', 'Próximos pasos']
}

const emptyForm = () => ({
  fecha: toDateInput(new Date()),
  hora: '',
  duracion: 45,

  resultado: '',
  nivelInteres: 0,
  siguienteAccion: '',
  fechaSeguimiento: '',
  recordatorio: '1d'
})

const AgendarPresentacionDialog = ({ open, onClose, deals, defaultDealId, onCreated, onViewHistory }: Props) => {
  const [dealId, setDealId] = useState<number | ''>('')
  const [displayName, setDisplayName] = useState<string>('')
  const [comment, setComment] = useState<string>('')
  const [conclusion, setConclusion] = useState<string>('')
  const [estado, setEstado] = useState<Estado>('programada')
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState<boolean>(false)
  const [alert, setAlert] = useState<{ severity: 'error' | 'success' | 'info'; message: string } | null>(null)
  const [editorKey, setEditorKey] = useState(0)

  useEffect(() => {
    if (open) {
      setDealId(defaultDealId ?? '')
      setDisplayName('')
      setComment('')
      setConclusion('')
      setEstado('programada')
      setForm(emptyForm())
      setAlert(null)
      setEditorKey(key => key + 1)
    }
  }, [open, defaultDealId])

  useEffect(() => {
    if (dealId === '') return

    const deal = deals.find(d => d.number === dealId)

    if (deal) setDisplayName(`Presentación - ${deal.clientProspectName}`)
  }, [dealId, deals])

  const setField = <K extends keyof ReturnType<typeof emptyForm>>(field: K, value: ReturnType<typeof emptyForm>[K]) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const selectedDeal = dealId === '' ? undefined : deals.find(d => d.number === dealId)
  const start = combineDateTime(form.fecha, form.hora)
  const isPast = !!start && start.getTime() < Date.now()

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

    if (!start) {
      setAlert({ severity: 'error', message: 'Seleccione la fecha y la hora' })

      return
    }

    let followUp: Date | null = null

    if (estado === 'realizada') {
      const message = !form.resultado
        ? 'Seleccione el resultado de la presentación'
        : !conclusion.replace(/<[^>]+>/g, '').trim()
          ? 'Escriba las conclusiones'
          : !form.siguienteAccion
            ? 'Seleccione la siguiente acción'
            : ''

      if (message) {
        setAlert({ severity: 'error', message })

        return
      }

      if (form.siguienteAccion !== 'ninguna') {
        followUp = combineDateTime(form.fechaSeguimiento, '09:00')

        if (!followUp) {
          setAlert({ severity: 'error', message: 'Seleccione la fecha de seguimiento' })

          return
        }
      }
    }

    const starDate = toLocalDateTime(start)
    const endDate = toLocalDateTime(new Date(start.getTime() + form.duracion * 60000))
    const warnings: string[] = []

    try {
      setLoading(true)

      const realizada = estado === 'realizada'

      await AgendarPresentacion({
        dealId,
        displayName,
        comment,
        starDate,
        endDate,
        clientName: selectedDeal?.clientProspectName ?? null,
        dealDescription: selectedDeal?.description ?? null,
        reminder: form.recordatorio,

        // Resultado: solo cuando se registra una presentación ya realizada.
        conclusion: realizada ? conclusion : null,
        result: realizada ? form.resultado : null,
        interestLevel: realizada && form.nivelInteres ? form.nivelInteres : null,
        nextAction: realizada ? form.siguienteAccion : null,
        nextActionDate: realizada && followUp ? toLocalDateTime(followUp) : null
      })

      if (realizada) {
        if (followUp) {
          try {
            await createNextAction({
              action: form.siguienteAccion,
              dealId,
              date: followUp,
              notes: limpiarHtml(conclusion) ?? ''
            })
          } catch (cause) {
            warnings.push(
              `No se pudo crear la siguiente acción: ${cause instanceof Error ? cause.message : 'error desconocido'}`
            )
          }
        }
      }
    } catch (err) {
      console.error('Error agendando presentación:', err)
      setAlert({ severity: 'error', message: err instanceof Error ? err.message : 'No se pudo agendar la presentación' })
      setLoading(false)

      return
    }

    setLoading(false)
    onClose()
    void Swal.fire({
      icon: warnings.length ? 'warning' : 'success',
      title: estado === 'realizada' ? 'Presentación registrada' : 'Presentación agendada correctamente',
      text: warnings.length
        ? `La presentación se creó, pero hubo problemas. ${warnings.join(' ')}`
        : estado === 'realizada'
          ? 'La presentación y su conclusión se guardaron correctamente.'
          : 'La presentación se agregó al calendario.',
      confirmButtonText: 'Aceptar',
      ...swalOnTop
    })
    onCreated?.()
  }

  // ---------- Secciones ----------

  const renderDetalle = () => (
    <SectionCard title='1. Detalle de la presentación'>
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={7}>
          <CustomTextField
            select
            fullWidth
            label={fieldLabel('Negociación', true)}
            value={dealId}
            onChange={e => setDealId(e.target.value === '' ? '' : Number(e.target.value))}
            SelectProps={{ displayEmpty: true }}
            InputProps={startIcon('tabler-heart-handshake')}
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
        <Grid item xs={12} sm={5}>
          <CustomTextField
            fullWidth
            label={fieldLabel('Nombre', true)}
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={5}>
          <CustomTextField
            fullWidth
            type='date'
            label={fieldLabel(estado === 'realizada' ? 'Fecha real de presentación' : 'Fecha', true)}
            value={form.fecha}
            onChange={e => setField('fecha', e.target.value)}
            InputProps={startIcon('tabler-calendar')}
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <CustomTextField
            fullWidth
            type='time'
            label={fieldLabel(estado === 'realizada' ? 'Hora real' : 'Hora', true)}
            value={form.hora}
            onChange={e => setField('hora', e.target.value)}
            InputProps={startIcon('tabler-clock')}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <DurationField value={form.duracion} onChange={v => setField('duracion', v)} />
        </Grid>
        {estado === 'realizada' && (
          <Grid item xs={12}>
            <CustomTextField
              fullWidth
              multiline
              rows={2}
              label='Comentario'
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
          </Grid>
        )}
      </Grid>
    </SectionCard>
  )

  const renderProgramada = () => (
    <>
      <SectionCard title='2. Comentario'>
        <CustomTextField
          fullWidth
          multiline
          rows={3}
          label='Comentario'
          placeholder='Temas a tratar, asistentes, materiales…'
          value={comment}
          onChange={e => setComment(e.target.value)}
        />
      </SectionCard>
      <SectionCard title='3. Recordatorio'>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={5}>
            <CustomTextField
              select
              fullWidth
              label='Recordatorio'
              value={form.recordatorio}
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

  const renderRealizada = () => (
    <>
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
              initialValue={conclusion}
              onChange={setConclusion}
              placeholder='Llenar después de realizada la presentación'
              readOnly={loading}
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

  return (
    <Dialog
      open={open}
      onClose={() => !loading && onClose()}
      maxWidth='lg'
      fullWidth
      PaperProps={{ sx: { borderRadius: '16px', maxWidth: 1000 } }}
    >
      <DialogHeader
        icon='tabler-calendar-plus'
        title={selectedDeal ? `Presentación #${selectedDeal.number}` : 'Agendar presentación'}
        subtitle='Programa la presentación o registra su resultado y conclusiones.'
        badge={
          isPast && estado === 'programada'
            ? {
                label: 'Fecha en el pasado',
                color: 'warning',
                icon: 'tabler-alert-triangle',
                note: 'La fecha seleccionada ya pasó.'
              }
            : undefined
        }
        onClose={onClose}
        disabled={loading}
      />

      <DialogContent sx={{ px: { xs: 3, md: 4 }, pb: 3 }}>
        <InfoStrip
          items={[
            { icon: 'tabler-building', label: 'Cliente / Prospecto', value: selectedDeal?.clientProspectName || '—' },
            {
              icon: 'tabler-heart-handshake',
              label: 'Negociación',
              value: selectedDeal ? selectedDeal.description || `#${selectedDeal.number}` : 'Sin seleccionar'
            },
            selectedDeal?.sellerPhoto
              ? { avatar: selectedDeal.sellerPhoto, label: 'Vendedor', value: selectedDeal.sellerName || '—' }
              : { icon: 'tabler-user', label: 'Vendedor', value: selectedDeal?.sellerName || '—' },
            {
              icon: 'tabler-calendar',
              label: 'Fecha y hora de presentación',
              value: start ? formatDisplayDate(start) : 'Sin definir'
            }
          ]}
          status={
            estado === 'realizada'
              ? { label: 'Realizada', color: 'success', icon: 'tabler-circle-check' }
              : { label: 'Nueva', color: 'info', icon: 'tabler-sparkles' }
          }
        />

        {alert && (
          <Alert severity={alert.severity} sx={{ mb: 3 }}>
            {alert.message}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <StatusStepper
              title='Estado de la presentación'
              options={ESTADOS}
              value={estado}
              onChange={setEstado}
              steps={STEPS[estado]}
              disabled={loading}
            />
          </Grid>

          <Grid item xs={12} md={8}>
            <Box component='fieldset' disabled={loading} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
              <Stack spacing={2.5}>
                {renderDetalle()}
                {estado === 'programada' ? renderProgramada() : renderRealizada()}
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
            disabled={loading}
            onClick={onClose}
            sx={{ minWidth: 120, fontWeight: 600 }}
          >
            Cancelar
          </Button>
          <Button
            variant='contained'
            onClick={handleSubmit}
            disabled={loading}
            startIcon={
              loading ? (
                <CircularProgress size={16} color='inherit' />
              ) : (
                <i className={estado === 'realizada' ? 'tabler-check' : 'tabler-calendar-plus'} />
              )
            }
            sx={{ minWidth: 170, fontWeight: 600 }}
          >
            {loading ? 'Guardando…' : estado === 'realizada' ? 'Guardar registro' : 'Agendar presentación'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default AgendarPresentacionDialog
