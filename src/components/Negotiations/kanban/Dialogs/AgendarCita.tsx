'use client'

import { useEffect, useRef, useState } from 'react'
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
  InputAdornment,
  MenuItem,
  Rating,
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
import { createDealInteraction } from '@/libs/CRMApi/InteractionsApi'
import { createNextAction } from '@/libs/CRMApi/NextActionApi'
import {
  MOTIVOS_NO_REALIZADA,
  NIVELES_INTERES,
  RESULTADOS,
  SIGUIENTES_ACCIONES,
  type ActivityStatus
} from './activityOptions'

export type ScheduleDealDetails = {
  amount?: number
  phase?: string
  sellerName?: string
  sellerPhoto?: string
  clientName?: string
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

  /** Fecha/hora programada de la actividad existente. Si ya pasó se marca como "Vencida". */
  fechaProgramada?: string | Date

  /** Acción del botón "Eliminar actividad". */
  onDelete?: () => void
}

type CalendarItem = { ID: number; Title: string; canEdit?: boolean; isPersonal?: boolean }
type CalendarContext = { userId: number; company: string }

// Campos del resultado que se guardan en la tabla Agenda (ver AgregarCamposResultadoAgenda.sql en MagyNet).
type ActivityResultPayload = {
  ActivityStatus: ActivityStatus
  IsClose?: boolean
  Result?: string | null
  InterestLevel?: number | null
  Conclusion?: string | null
  NextAction?: string | null
  NextActionDate?: string | null
  NotDoneReason?: string | null
  NotDoneComment?: string | null
}

const initialExtra = {
  resultado: '',
  nivelInteres: 0,
  conclusion: '',
  siguienteAccion: '',
  siguienteFecha: '',
  siguienteHora: '',
  motivoNoRealizada: '',
  comentarioNoRealizada: ''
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
  type,
  result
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
  result?: ActivityResultPayload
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
      DealId: dealId,
      ...result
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
  negotiation,
  fechaProgramada

  /*,
  onDelete*/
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
  const [status, setStatus] = useState<ActivityStatus>('reprogramar')
  const [extra, setExtra] = useState(initialExtra)
  const isAppointment = type === 1
  const isCall = agendaType === 3
  const label = isCall ? 'llamada' : 'cita'
  const labelCap = isCall ? 'Llamada' : 'Cita'
  const vencida = fechaProgramada ? new Date(fechaProgramada).getTime() < Date.now() : false

  const handleExtraChange = <K extends keyof typeof initialExtra>(field: K, value: (typeof initialExtra)[K]) => {
    setExtra(prev => ({ ...prev, [field]: value }))
  }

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
    setStatus('reprogramar')
    setExtra(initialExtra)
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
              clientName: deal.contactName || deal.companyName,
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

  // Arma los datos del resultado según el estado elegido y valida los campos obligatorios.
  const buildResultPayload = (): { payload: ActivityResultPayload; start: Date; end: Date; allDay: boolean } => {
    if (status === 'reprogramar') {
      // Las utilidades validan fecha/hora y calculan el fin según duración o todo el día.
      const { start, end } = scheduleDates(date, time, duration, allDay)

      return { payload: { ActivityStatus: 'reprogramar' }, start, end, allDay }
    }

    // Una actividad realizada o no realizada se registra con la fecha y hora actual.
    const start = new Date()
    const end = new Date(start.getTime() + 30 * 60 * 1000)

    if (status === 'realizada') {
      if (!extra.resultado) throw new Error('Seleccione el resultado de la actividad.')
      if (!extra.conclusion.trim()) throw new Error('Escriba la conclusión de la actividad.')

      let nextActionDate: string | null = null

      if (extra.siguienteAccion && extra.siguienteAccion !== 'ninguna') {
        if (!extra.siguienteFecha || !extra.siguienteHora)
          throw new Error('Indique la fecha y hora de la siguiente acción.')
        nextActionDate = formatOffsetIso(new Date(`${extra.siguienteFecha}T${extra.siguienteHora}`))
      }

      return {
        payload: {
          ActivityStatus: 'realizada',
          IsClose: true,
          Result: extra.resultado,
          InterestLevel: extra.nivelInteres || null,
          Conclusion: extra.conclusion.trim(),
          NextAction: extra.siguienteAccion || null,
          NextActionDate: nextActionDate
        },
        start,
        end,
        allDay: false
      }
    }

    if (!extra.motivoNoRealizada) throw new Error('Seleccione el motivo por el que no se realizó.')

    return {
      payload: {
        ActivityStatus: 'no-realizada',
        NotDoneReason: extra.motivoNoRealizada,
        NotDoneComment: extra.comentarioNoRealizada.trim() || null
      },
      start,
      end,
      allDay: false
    }
  }

  const handleSave = async () => {
    // El ref bloquea un segundo envío incluso antes de que React actualice el botón.
    if (savingRef.current) return
    setError('')

    const warnings: string[] = []

    try {
      if (!activityTitle.trim()) throw new Error('Escriba el título de la actividad.')
      if (!dealId) throw new Error('Seleccione una negociación válida.')
      if (!context || !selectedCalendarId) throw new Error('No se pudo asignar el calendario del responsable.')

      const { payload, start, end, allDay: isAllDay } = buildResultPayload()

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
        allDay: isAllDay,
        type: agendaType,
        result: payload
      })

      // Una llamada registrada como realizada también crea su interacción en la negociación.
      if (status === 'realizada' && isCall) {
        try {
          await createDealInteraction({
            dealId,
            subject: activityTitle.trim(),
            conclusion: payload.Conclusion || ''
          })
        } catch (cause) {
          warnings.push(
            `No se pudo registrar la interacción: ${cause instanceof Error ? cause.message : 'error desconocido'}`
          )
        }
      }

      // Al registrarla como realizada, también se crea la siguiente acción elegida.
      if (status === 'realizada' && payload.NextAction && payload.NextAction !== 'ninguna' && payload.NextActionDate) {
        try {
          await createNextAction({
            action: payload.NextAction,
            dealId,
            date: new Date(payload.NextActionDate),
            notes: payload.Conclusion || ''
          })
        } catch (cause) {
          warnings.push(
            `No se pudo crear la siguiente acción: ${cause instanceof Error ? cause.message : 'error desconocido'}`
          )
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo agendar la actividad.')

      return
    } finally {
      savingRef.current = false
      setSaving(false)
    }

    // Solo tras una respuesta correcta avisamos a la vista de origen para que refresque sus datos.
    const activityName = isCall ? 'Llamada' : 'Cita'

    onClose()
    void Swal.fire({
      icon: warnings.length ? 'warning' : 'success',
      title:
        status === 'reprogramar' ? `${activityName} agendada correctamente` : `${activityName} registrada correctamente`,
      text: warnings.length
        ? `El resultado se guardó, pero hubo problemas. ${warnings.join(' ')}`
        : status === 'reprogramar'
          ? `La ${label} se agregó al calendario del vendedor.`
          : `El resultado de la ${label} se guardó en la negociación.`,
      confirmButtonText: 'Aceptar',
      didOpen: () => {
        const container = Swal.getContainer()

        // El popup debe quedar visible sobre los diálogos de las vistas de origen.
        if (container) container.style.zIndex = '20000'
      }
    })
    onCreated?.()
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

  const ESTADOS: { value: ActivityStatus; label: string; icon: string; color: string }[] = [
    // {
    //   value: 'realizada',
    //   label: `${labelCap} realizada`,
    //   icon: 'tabler-circle-check-filled',
    //   color: 'var(--mui-palette-success-main)'
    // },

    {
      value: 'reprogramar',
      label: `Reprogramar ${label}`,
      icon: 'tabler-calendar-event',
      color: 'var(--mui-palette-primary-main)'
    },

    // {
    //   value: 'no-realizada',
    //   label: 'No realizada',
    //   icon: 'tabler-circle-x-filled',
    //   color: 'var(--mui-palette-error-main)'
    // }
  ]

  const infoItems = [
    { icon: 'tabler-heart-handshake', label: 'Negociación', value: dealId ? `#${dealId}` : title || '—' },
    { icon: 'tabler-building', label: 'Cliente / Prospecto', value: details.clientName || title || '—' },
    { icon: 'tabler-target-arrow', label: 'Objetivo', value: activityTitle || 'Sin definir' }
  ]

  const panelTitle =
    status === 'realizada'
      ? `Resultado de la ${label}`
      : status === 'reprogramar'
        ? `Programar ${label}`
        : `${labelCap} no realizada`

  // ---------- Secciones del panel derecho ----------

  const renderProgramar = () => (
    <Box component='fieldset' disabled={saving} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={8}>
          <CustomTextField
            fullWidth
            label={fieldLabel('Título de la actividad', true)}
            value={activityTitle}
            onChange={event => setActivityTitle(event.target.value)}
            InputProps={startIcon('tabler-target-arrow')}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <CustomTextField
            fullWidth
            label={fieldLabel('Tipo', true)}
            select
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
            InputProps={startIcon(isCall ? 'tabler-phone' : 'tabler-calendar-event')}
          >
            <MenuItem value={3}>Llamada</MenuItem>
            {/* <MenuItem value={1}>Cita</MenuItem> */}
          </CustomTextField>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, p: 2.5, borderRadius: '12px', backgroundColor: 'var(--mui-palette-primary-lighterOpacity)' }}>
        <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mb: 1.5 }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
            Fecha y hora
          </Typography>
          <FormControlLabel
            sx={{ m: 0 }}
            control={<Switch size='small' checked={allDay} onChange={event => setAllDay(event.target.checked)} />}
            label={<Typography variant='body2'>Todo el día</Typography>}
          />
        </Stack>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={5}>
            <CustomTextField
              fullWidth
              type='date'
              label={fieldLabel('Fecha', true)}
              value={date}
              onChange={event => setDate(event.target.value)}
              InputProps={startIcon('tabler-calendar')}
            />
          </Grid>
          <Grid item xs={6} sm={4}>
            <CustomTextField
              fullWidth
              type='time'
              label={fieldLabel('Hora', !allDay)}
              disabled={allDay}
              value={time}
              onChange={event => setTime(event.target.value)}
              InputProps={startIcon('tabler-clock')}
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
        </Grid>
      </Box>

      <Box sx={{ mt: 3 }}>
        {/* Las notas se guardan en el campo Description de esta actividad. */}
        <Typography component='div' variant='body2' sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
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
      </Box>
    </Box>
  )

  const renderRealizada = () => (
    <>
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={7}>
          <CustomTextField
            select
            fullWidth
            label={fieldLabel('Resultado', true)}
            value={extra.resultado}
            onChange={e => handleExtraChange('resultado', e.target.value)}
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
              backgroundColor: extra.nivelInteres
                ? 'var(--mui-palette-success-lightOpacity)'
                : 'var(--mui-palette-action-hover)'
            }}
          >
            <Rating
              value={extra.nivelInteres}
              onChange={(_, v) => handleExtraChange('nivelInteres', v ?? 0)}
              sx={{ '& .MuiRating-iconFilled': { color: 'success.main' } }}
            />
            <Typography
              variant='body2'
              sx={{ fontWeight: 700, color: extra.nivelInteres ? 'success.main' : 'text.disabled', pr: 1 }}
            >
              {NIVELES_INTERES[extra.nivelInteres] || 'Sin calificar'}
            </Typography>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <CustomTextField
            fullWidth
            multiline
            rows={3}
            label={fieldLabel('Conclusión', true)}
            placeholder={`Describe el resultado de la ${label}...`}
            value={extra.conclusion}
            onChange={e => handleExtraChange('conclusion', e.target.value)}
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
              value={extra.siguienteAccion}
              onChange={e => handleExtraChange('siguienteAccion', e.target.value)}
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
              value={extra.siguienteFecha}
              onChange={e => handleExtraChange('siguienteFecha', e.target.value)}
              disabled={extra.siguienteAccion === 'ninguna'}
              InputProps={startIcon('tabler-calendar')}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <CustomTextField
              fullWidth
              type='time'
              label={fieldLabel('Hora', true)}
              value={extra.siguienteHora}
              onChange={e => handleExtraChange('siguienteHora', e.target.value)}
              disabled={extra.siguienteAccion === 'ninguna'}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  )

  const renderNoRealizada = () => (
    <Grid container spacing={2.5}>
      <Grid item xs={12}>
        <CustomTextField
          select
          fullWidth
          label={fieldLabel('Motivo', true)}
          value={extra.motivoNoRealizada}
          onChange={e => handleExtraChange('motivoNoRealizada', e.target.value)}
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
          value={extra.comentarioNoRealizada}
          onChange={e => handleExtraChange('comentarioNoRealizada', e.target.value)}
        />
      </Grid>
    </Grid>
  )

  const isScheduling = status === 'reprogramar'

  return (
    <Dialog
      open={open}
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth='md'
      aria-labelledby='schedule-appointment-dialog-title'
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
            <i className={`${isCall ? 'tabler-phone' : 'tabler-calendar-event'} text-[26px]`} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Typography
                component='h2'
                variant='h4'
                id='schedule-appointment-dialog-title'
                sx={{ fontWeight: 700, lineHeight: 1.3 }}
              >
                {activityTitle || `Agendar ${label}`}
              </Typography>
              {vencida && (
                <Chip
                  size='small'
                  color='error'
                  variant='tonal'
                  icon={<i className='tabler-alert-triangle text-base' />}
                  label='Vencida'
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Box>
            <Typography variant='body2' color='text.secondary'>
              Registra el resultado o reprograma la {label}.
            </Typography>
          </Box>
        </Box>
        <IconButton aria-label='Cerrar' size='small' disabled={saving} onClick={onClose}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: { xs: 3, md: 4 }, pb: 3 }}>
        {/* Resumen de la negociación */}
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

        {(loadError || error) && (
          <Stack spacing={2} sx={{ mb: 3 }}>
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
          </Stack>
        )}

        <Grid container spacing={3}>
          {/* Columna izquierda */}
          <Grid item xs={12} md={4}>
            <Stack  spacing={3}>
              <Box  sx={{ ...softPanel, p: 1.5 }}>
                <Stack spacing={0.5} role='radiogroup' aria-label='Estado de la actividad'>
                  {ESTADOS.map(option => {
                    const selected = status === option.value

                    const select = () => !saving && setStatus(option.value)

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

              {vencida && (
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
                      La fecha y hora de la {label} ya pasó. Registra el resultado o reprograma la actividad.
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* Detalle de la negociación */}
              <Box sx={{ ...softPanel, p: 2.5 }}>
                <Typography variant='caption' color='text.secondary'>
                  Responsable
                </Typography>
                <Stack direction='row' alignItems='center' spacing={1.5} sx={{ mt: 1, mb: 2 }}>
                  <Avatar src={details.sellerPhoto} sx={{ width: 32, height: 32 }}>
                    {details.sellerName?.slice(0, 1) || <i className='tabler-user' />}
                  </Avatar>
                  <Typography sx={{ fontWeight: 600 }} noWrap>
                    {details.sellerName || 'Responsable de la negociación'}
                  </Typography>
                </Stack>
                <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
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
                {loading && (
                  <Stack direction='row' spacing={1.5} alignItems='center' role='status' sx={{ mt: 2 }}>
                    <CircularProgress size={14} />
                    <Typography variant='caption'>Cargando calendario del responsable…</Typography>
                  </Stack>
                )}
              </Box>
            </Stack>
          </Grid>

          {/* Columna derecha */}
          <Grid item xs={12} md={8}>
            <Box sx={{ ...panelStyle, p: 3 }}>
              <Typography variant='h6' sx={{ fontWeight: 700, mb: 2.5 }}>
                {panelTitle}
              </Typography>

              {status === 'reprogramar' && renderProgramar()}
              {status === 'realizada' && renderRealizada()}
              {status === 'no-realizada' && renderNoRealizada()}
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
        {/* <Button
          onClick={() => onDelete?.()}
          variant='outlined'
          color='secondary'
          disabled={saving}
          startIcon={<i className='tabler-trash' style={{ color: 'var(--mui-palette-error-main)' }} />}
          sx={{ fontWeight: 600 }}
        >
          Eliminar actividad
        </Button> */}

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
            disabled={saving || loading || !!loadError || !context || !selectedCalendarId}
            onClick={handleSave}
            startIcon={
              saving ? (
                <CircularProgress size={16} color='inherit' />
              ) : (
                <i className={isScheduling ? 'tabler-calendar-plus' : 'tabler-check'} />
              )
            }
            sx={{ minWidth: 140, fontWeight: 600 }}
          >
            {saving ? 'Guardando…' : isScheduling ? `Agendar ${label}` : 'Guardar'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default AgendarCita
