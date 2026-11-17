'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import { ContentState, EditorState, convertToRaw } from 'draft-js'
import draftToHtml from 'draftjs-to-html'

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Switch,
  Typography
} from '@mui/material'

import CustomTextField from '@core/components/mui/TextField'
import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { GetEmployeeBySellerId, GetNegotiationbyId, GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests'
import { MagyNetApi } from '@/libs/ApiConfi.js'
import { formatOffsetIso, localDateValue, scheduleDates } from './scheduleActivity'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'

export type ScheduleDealDetails = {
  amount?: number
  phase?: string
  sellerName?: string
  sellerPhoto?: string
}

type AgendarCitaProps = {
  open: boolean
  onClose: () => void
  onCreated?: () => void
  title?: string
  calendarId?: number
  dealId?: number
  description?: string
  sellerId?: string
  type: number
  negotiation?: ScheduleDealDetails
}

type CalendarItem = { ID: number; Title: string; canEdit?: boolean; isPersonal?: boolean }
type CalendarContext = { userId: number; company: string }

// Comparte el guardado del evento y su vínculo con la negociación entre ambos flujos.
const createCalendarActivity = async ({
  context,
  calendarId,
  dealId,
  title,
  description,
  start,
  end,
  allDay,
  type
}: {
  context: CalendarContext
  calendarId: number
  dealId: number
  title: string
  description: string
  start: Date
  end: Date
  allDay: boolean
  type: number
}) => {
  const token = await getToken()
  const query = new URLSearchParams({ currentUserId: String(context.userId), CompanySelected: context.company })
  const response = await fetch(`${MagyNetApi}/Calendar/add?${query}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      CalendarioID: calendarId,
      CreatedBy: context.userId,
      Content: title.trim(),
      Title: title.trim(),
      Description: description,
      DateTime: formatOffsetIso(start),
      StarDate: formatOffsetIso(start),
      EndDate: formatOffsetIso(end),
      AllDay: allDay,
      Color: '#7367F0',
      AgendaType: type,
      clientCode: '',
      ProspectCode: '',
      DealId: dealId
    })
  })

  if (!response.ok) throw new Error('No se pudo agendar la actividad. Intente nuevamente.')
}

/**
 * Las citas se crean automáticamente al abrir la acción; las llamadas conservan su formulario.
 * El calendario se obtiene del vendedor de la negociación sin solicitar una selección manual.
 */
const AgendarCita = ({
  open,
  onClose,
  onCreated,
  title,
  calendarId,
  dealId,
  description,
  sellerId,
  type,
  negotiation
}: AgendarCitaProps) => {
  const [selectedCalendarId, setSelectedCalendarId] = useState<number | ''>('')
  const [context, setContext] = useState<CalendarContext | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const automaticAttemptRef = useRef<string | null>(null)
  const callbacksRef = useRef({ onCreated, onClose })

  callbacksRef.current = { onCreated, onClose }
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [retry, setRetry] = useState(0)
  const [activityTitle, setActivityTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [notesEditorState, setNotesEditorState] = useState(() => EditorState.createEmpty())
  const [date, setDate] = useState('')
  const [time, setTime] = useState('10:00')
  const [duration, setDuration] = useState(30)
  const [allDay, setAllDay] = useState(false)
  const [details, setDetails] = useState<ScheduleDealDetails>({})
  const [agendaType, setAgendaType] = useState(type)
  const isAppointment = type === 1
  const isCall = agendaType === 3
  const label = isCall ? 'llamada' : 'cita'

  // Cada apertura inicia un formulario nuevo con los datos de la negociación seleccionada.
  useEffect(() => {
    if (!open) return
    setAgendaType(type)
    setActivityTitle(type === 3 ? 'Llamada de seguimiento' : 'Cita de seguimiento')
    setNotes(description || '')
    setDate(localDateValue(new Date()))
    setTime('10:00')
    setDuration(30)
    setAllDay(false)
    setError('')
  }, [open, dealId, description, type])

  // Al abrir, recuperamos las notas anteriores: texto simple o HTML con formato.
  // La cancelación evita actualizar otra negociación si el diálogo cambia mientras carga el editor.
  useEffect(() => {
    if (!open) return
    let cancelled = false
    const initialNotes = description || ''

    setNotesEditorState(EditorState.createWithContent(ContentState.createFromText(initialNotes)))

    if (/<\/?[a-z][^>]*>/i.test(initialNotes)) {
      void import('html-to-draftjs').then(({ default: htmlToDraft }) => {
        if (cancelled) return
        const { contentBlocks, entityMap } = htmlToDraft(initialNotes)

        setNotesEditorState(EditorState.createWithContent(ContentState.createFromBlockArray(contentBlocks, entityMap)))
      })
    }

    return () => {
      cancelled = true
    }
  }, [open, dealId, description])

  // Solo serializamos cuando cambia el contenido; mover el cursor no modifica las notas guardadas.
  const handleNotesChange = (nextState: EditorState) => {
    setNotesEditorState(nextState)
    const content = nextState.getCurrentContent()

    if (content !== notesEditorState.getCurrentContent()) {
      setNotes(content.hasText() ? draftToHtml(convertToRaw(content)) : '')
    }
  }

  // Resolvemos el responsable y sus calendarios antes de habilitar el guardado.
  useEffect(() => {
    if (!open) {
      automaticAttemptRef.current = null

      return
    }
    const controller = new AbortController()

    const load = async () => {
      setLoading(true)
      setLoadError('')
      setContext(null)
      setSelectedCalendarId('')
      setDetails(negotiation || {})

      try {
        const values = JSON.parse(localStorage.getItem('Values') || '{}')

        // La consulta de calendarios y el guardado deben utilizar la misma empresa de la sesión.
        const company = String(values.companycode ?? values.companySelected ?? 'TB')
        let resolvedSellerId = Number(sellerId)

        // Algunas vistas solo envían el ID; completamos sus datos consultando la negociación.
        if ((!resolvedSellerId || !negotiation) && dealId) {
          const deal = await GetNegotiationbyId(dealId)

          resolvedSellerId ||= Number(deal?.sellerId)
          if (deal && !controller.signal.aborted) {
            setDetails({
              amount: deal.totalAmount,
              phase: deal.phaseName,
              sellerName: deal.salesPersonName,
              sellerPhoto: deal.salesPersonPhoto,
              ...negotiation
            })
          }
        }

        if (!resolvedSellerId) throw new Error('No se pudo identificar al responsable de la negociación.')

        const [userId, employeeId, token] = await Promise.all([
          GetUserIDBySeller(resolvedSellerId),
          GetEmployeeBySellerId(resolvedSellerId),
          getToken()
        ])

        if (!Number(userId) || !Number(employeeId))
          throw new Error('El responsable no tiene un usuario o empleado de calendario válido.')

        const query = new URLSearchParams({
          employeeID: String(employeeId),
          currentUserId: String(userId),
          CompanySelected: company
        })
        const response = await fetch(`${MagyNetApi}/Calendario/GetCalendariosByEmployeeID?${query}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        })

        if (!response.ok) throw new Error('No se pudieron cargar los calendarios. Intente nuevamente.')
        const data: CalendarItem[] = await response.json()

        if (controller.signal.aborted) return

        // Excluimos calendarios que indiquen explícitamente que no permiten editar.
        const available = Array.isArray(data) ? data.filter(item => item.canEdit !== false) : []

        // Asigna el calendario del vendedor sin pedir una selección al usuario.
        // Prioridad: calendario recibido, calendario personal y primer calendario disponible.
        const resolvedCalendarId =
          available.find(item => item.ID === calendarId)?.ID ??
          available.find(item => item.isPersonal)?.ID ??
          available[0]?.ID

        setSelectedCalendarId(resolvedCalendarId ?? '')
        setContext({ userId: Number(userId), company })
        if (!resolvedCalendarId) throw new Error('El responsable no tiene calendarios disponibles para agendar.')

        if (isAppointment) {
          if (!dealId) throw new Error('Seleccione una negociación válida.')
          const attemptKey = `${dealId}:${retry}`

          // Evita repetir la creación cuando React vuelve a ejecutar la carga.
          if (automaticAttemptRef.current === attemptKey || savingRef.current) return
          automaticAttemptRef.current = attemptKey
          savingRef.current = true
          setSaving(true)

          try {
            const start = new Date()
            const end = new Date(start.getTime() + 30 * 60 * 1000)

            await createCalendarActivity({
              context: { userId: Number(userId), company },
              calendarId: resolvedCalendarId,
              dealId,
              title: title ? `Cita - ${title}` : `Cita - Negociación #${dealId}`,
              description: description || '',
              start,
              end,
              allDay: false,
              type: 1
            })
          } finally {
            savingRef.current = false
            setSaving(false)
          }

          // La confirmación solo aparece después de que el servidor acepta el guardado.
          callbacksRef.current.onClose()
          void Swal.fire({
            icon: 'success',
            title: 'Cita agendada correctamente',
            text: 'La cita se agregó al calendario del vendedor.',
            confirmButtonText: 'Aceptar',
            didOpen: () => {
              const container = Swal.getContainer()

              // El popup debe quedar visible sobre los diálogos de las vistas de origen.
              if (container) container.style.zIndex = '20000'
            }
          })
          callbacksRef.current.onCreated?.()
        }
      } catch (cause) {
        if (!controller.signal.aborted)
          setLoadError(cause instanceof Error ? cause.message : 'No se pudieron cargar los calendarios.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void load()

    // Al cerrar o cambiar de negociación, descartamos las respuestas de la carga anterior.
    return () => controller.abort()
  }, [open, sellerId, dealId, calendarId, negotiation, retry, isAppointment, title, description])

  const handleSave = async () => {
    // El ref bloquea un segundo envío incluso antes de que React actualice el botón.
    if (savingRef.current) return
    setError('')

    try {
      if (!activityTitle.trim()) throw new Error('Escriba el título de la actividad.')
      if (!dealId) throw new Error('Seleccione una negociación válida.')
      if (!context || !selectedCalendarId) throw new Error('No se pudo asignar el calendario del responsable.')

      // Las utilidades validan fecha/hora y calculan el fin según duración o todo el día.
      const { start, end } = scheduleDates(date, time, duration, allDay)

      savingRef.current = true
      setSaving(true)
      await createCalendarActivity({
        context,
        calendarId: selectedCalendarId,
        dealId,
        title: activityTitle,
        description: notes,
        start,
        end,
        allDay,
        type: agendaType
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo agendar la actividad.')

      return
    } finally {
      savingRef.current = false
      setSaving(false)
    }

    // Solo tras una respuesta correcta avisamos a la vista de origen para que refresque sus datos.
    toast.success(`${isCall ? 'Llamada' : 'Cita'} agendada correctamente`)
    onCreated?.()
    onClose()
  }

  if (isAppointment) {
    return open ? (
      <Box role='status' aria-live='polite'>
        {loadError ? (
          <Alert
            severity='error'
            onClose={onClose}
            action={
              <Button color='inherit' onClick={() => setRetry(value => value + 1)}>
                Reintentar
              </Button>
            }
          >
            {loadError}
          </Alert>
        ) : (
          <Typography color='text.secondary'>Agendando cita en el calendario del vendedor…</Typography>
        )}
      </Box>
    ) : null
  }

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth='md'
      aria-labelledby='schedule-appointment-dialog-title'
      PaperProps={{ sx: { maxWidth: 780, borderRadius: 4 } }}
    >
      <DialogTitle sx={{ px: { xs: 4, sm: 6 }, py: 5, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction='row' alignItems='center' spacing={3}>
          <Avatar
            variant='rounded'
            sx={{ bgcolor: 'primary.lightOpacity', color: 'primary.main', width: 50, height: 50 }}
          >
            <i className={isCall ? 'tabler-phone' : 'tabler-calendar-event'} />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography component='h2' variant='h4' id='schedule-appointment-dialog-title'>
              Agendar {label}
            </Typography>
            <Typography variant='body2'>Programa una {label} de seguimiento para esta negociación.</Typography>
          </Box>
          <IconButton aria-label='Cerrar' disabled={saving} onClick={onClose}>
            <i className='tabler-x' />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 4, sm: 6 }, py: '24px !important' }}>
        <Stack spacing={5}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={3}
            alignItems={{ sm: 'center' }}
            sx={{ bgcolor: 'primary.lightOpacity', borderRadius: 2, p: 3 }}
          >
            <Stack direction='row' spacing={3} alignItems='center' sx={{ flex: 1, minWidth: 0 }}>
              <i className='tabler-heart-handshake text-primary' />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant='caption' color='text.secondary'>
                  Negociación
                </Typography>
                <Typography fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>
                  {title || `Negociación #${dealId}`}
                </Typography>
              </Box>
            </Stack>
            <Stack direction='row' spacing={2} flexWrap='wrap' useFlexGap>
              {details.amount != null && (
                <Chip
                  size='small'
                  color='primary'
                  variant='tonal'
                  label={new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    maximumFractionDigits: 2
                  }).format(details.amount)}
                />
              )}
              {details.phase && <Chip size='small' color='primary' variant='outlined' label={details.phase} />}
            </Stack>
          </Stack>
          {loadError && (
            <Alert
              severity='error'
              action={
                <Button color='inherit' size='small' disabled={loading} onClick={() => setRetry(value => value + 1)}>
                  Reintentar
                </Button>
              }
            >
              {loadError}
            </Alert>
          )}
          {error && (
            <Alert severity='error' role='alert'>
              {error}
            </Alert>
          )}
          <Box component='fieldset' disabled={saving} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
            <Grid container spacing={4}>
              <Grid item xs={12} sm={8}>
                <CustomTextField
                  fullWidth
                  required
                  label='Título de la actividad'
                  value={activityTitle}
                  onChange={event => setActivityTitle(event.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField
                  fullWidth
                  label='Tipo'
                  select
                  required
                  value={agendaType}
                  onChange={event => {
                    const nextType = Number(event.target.value)

                    setAgendaType(nextType)
                    setActivityTitle(current =>
                      current === (isCall ? 'Llamada de seguimiento' : 'Cita de seguimiento')
                        ? nextType === 3
                          ? 'Llamada de seguimiento'
                          : 'Cita de seguimiento'
                        : current
                    )
                  }}
                  InputProps={{
                    startAdornment: (
                      <i className={`${isCall ? 'tabler-phone' : 'tabler-calendar-event'} text-primary mie-2`} />
                    )
                  }}
                >
                  <MenuItem value={3}>Llamada</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomTextField
                  fullWidth
                  required
                  type='date'
                  label='Fecha'
                  value={date}
                  onChange={event => setDate(event.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <CustomTextField
                  fullWidth
                  required={!allDay}
                  type='time'
                  label='Hora'
                  disabled={allDay}
                  value={time}
                  onChange={event => setTime(event.target.value)}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <CustomTextField
                  select
                  fullWidth
                  label='Duración'
                  disabled={allDay}
                  value={duration}
                  onChange={event => setDuration(Number(event.target.value))}
                >
                  {[15, 30, 45, 60, 90, 120].map(minutes => (
                    <MenuItem key={minutes} value={minutes}>
                      {minutes < 60 ? `${minutes} min` : `${minutes / 60} h`}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
              <Grid item xs={12} sm={2} sx={{ display: 'flex', alignItems: 'flex-end' }}>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={<Switch size='small' checked={allDay} onChange={event => setAllDay(event.target.checked)} />}
                  label={<Typography variant='body2'>Todo el día</Typography>}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  Responsable
                </Typography>
                <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2 }}>
                  <Chip
                    color='primary'
                    variant='tonal'
                    avatar={
                      <Avatar src={details.sellerPhoto}>
                        {details.sellerName?.slice(0, 1) || <i className='tabler-user' />}
                      </Avatar>
                    }
                    label={details.sellerName ? `${details.sellerName} (Responsable)` : 'Responsable de la negociación'}
                  />
                </Box>
              </Grid>
              <Grid item xs={12}>
                {/* Las notas se guardan en el campo Description de esta actividad. */}
                <Typography
                  component='div'
                  variant='body2'
                  sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}
                >
                  <i className='tabler-notes' aria-hidden />
                  Notas
                </Typography>
                <AppReactDraftWysiwyg
                  editorState={notesEditorState}
                  readOnly={saving}
                  ariaLabel='Notas'
                  localization={{ locale: 'es' }}
                  placeholder={`Añade los temas y próximos pasos de la ${label}…`}
                  onEditorStateChange={handleNotesChange}
                  toolbar={{
                    options: ['inline', 'list', 'link'],
                    inline: { options: ['bold', 'italic'] },
                    list: { options: ['unordered'] },
                    link: { options: ['link'], defaultTargetOption: '_blank', showOpenOptionOnHover: false }
                  }}
                  boxProps={{
                    sx: {
                      '& .rdw-editor-wrapper': { borderRadius: 2, borderColor: 'divider' },
                      '& .rdw-editor-wrapper .rdw-editor-toolbar': {
                        borderRadius: '8px 8px 0 0',
                        px: 2,
                        py: 1,
                        gap: 1,
                        pointerEvents: saving ? 'none' : 'auto',
                        opacity: saving ? 0.5 : 1
                      },
                      '& .rdw-inline-wrapper, & .rdw-list-wrapper, & .rdw-link-wrapper': { mb: 0 },
                      '& .rdw-link-wrapper': { borderLeft: 1, borderColor: 'divider', pl: 2 },
                      '& .rdw-editor-wrapper .rdw-editor-toolbar .rdw-option-wrapper': {
                        border: 0,
                        background: 'transparent',
                        minWidth: 28,
                        height: 28,
                        m: 0
                      },
                      '& .rdw-option-active': { bgcolor: 'primary.lightOpacity', boxShadow: 'none' },
                      '& .rdw-editor-wrapper .rdw-editor-main': {
                        minHeight: 84,
                        px: 3,
                        py: 1,
                        fontSize: '0.875rem',
                        overflowWrap: 'anywhere'
                      },
                      '& .public-DraftStyleDefault-block': { my: 1 },
                      '& .rdw-link-modal': { zIndex: 2, left: { xs: -110, sm: 0 } }
                    }
                  }}
                />
              </Grid>
            </Grid>
          </Box>
          {loading && (
            <Stack direction='row' spacing={2} alignItems='center' role='status'>
              <CircularProgress size={16} />
              <Typography variant='body2'>Cargando calendario del responsable…</Typography>
            </Stack>
          )}
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{ px: { xs: 4, sm: 6 }, py: 4, borderTop: 1, borderColor: 'divider', gap: 2, flexWrap: 'wrap' }}
      >
        <Box sx={{ flex: 1 }} />
        <Button variant='outlined' color='secondary' disabled={saving} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant='contained'
          disabled={saving || loading || !!loadError || !context || !selectedCalendarId}
          onClick={handleSave}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='tabler-calendar-plus' />}
        >
          {saving ? 'Agendando…' : `Agendar ${label}`}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AgendarCita
