import type { EventInput } from '@fullcalendar/core'

import type { SupervidorNegociacionDTO } from '../SupervisionNegociaciones/SupervisionNegociacionesTable'
import type { PresentacionCalendarDTO } from '@/libs/CRMApi/PresentacionesCalendarApi'

export type ActivityKind =
  | 'llamada-realizada'
  | 'llamada-agendada'
  | 'visita-realizada'
  | 'visita-agendada'
  | 'presentacion'
  | 'cita'
  | 'tarea'
  | 'solicitud'
  | 'negociacion'

export type CalendarActivity = {
  id: string
  kind: ActivityKind
  title: string
  start: string
  end?: string
  dueAt?: string
  allDay: boolean
  completed: boolean
  cancelled?: boolean
  description?: string
  subject?: string
  conclusion?: string
  sellerName?: string
  responsibleName?: string
  status?: string
  dealId?: number
  deal?: SupervidorNegociacionDTO
  presentation?: PresentacionCalendarDTO

  /** Id del registro en la tabla Agenda (MagyNet); permite editar y eliminar la actividad. */
  agendaId?: number

  /** Fila original de la agenda, usada para conservar sus datos al llamar a Calendar/edit. */
  agendaRecord?: Record<string, any>

  /** Estado registrado en el diálogo de la llamada: "realizada", "reprogramar" o "no-realizada". */
  activityStatus?: string
}

export const ACTIVITY_TYPES: Record<ActivityKind, { label: string; icon: string; tone: string }> = {
  'llamada-realizada': { label: 'Llamada realizada', icon: 'tabler-phone-check', tone: 'completed' },
  'llamada-agendada': { label: 'Llamada agendada', icon: 'tabler-phone-pause', tone: 'scheduled' },
  'visita-realizada': { label: 'Visita realizada', icon: 'tabler-calendar-check', tone: 'completed' },
  'visita-agendada': { label: 'Visita agendada', icon: 'tabler-calendar-event', tone: 'scheduled' },
  presentacion: { label: 'Presentación', icon: 'tabler-presentation', tone: 'presentation' },
  cita: { label: 'Cita', icon: 'tabler-calendar-time', tone: 'scheduled' },
  tarea: { label: 'Tarea', icon: 'tabler-checkbox', tone: 'task' },
  solicitud: { label: 'Solicitud', icon: 'tabler-ticket', tone: 'request' },
  negociacion: { label: 'Negociación', icon: 'tabler-briefcase', tone: 'deal' }
}

type ApiRow = Record<string, any>

export const calendarRows = (response: any): ApiRow[] => {
  const rows = Array.isArray(response)
    ? response
    : response?.data ?? response?.result ?? response?.items ?? response?.Items ?? []

  return Array.isArray(rows) ? rows : []
}

export const validCalendarDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !value.trim()) return false
  const date = new Date(value)

  return !Number.isNaN(date.getTime()) && date.getFullYear() > 1900
}

export const parseCalendarDate = (value: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)

    return new Date(year, month - 1, day)
  }

  return new Date(value)
}

const firstDate = (...values: unknown[]) => values.find(validCalendarDate) as string | undefined
const text = (value: unknown) => String(value ?? '').trim()
const normalized = (value: unknown) =>
  text(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const flag = (value: unknown) => value === true || value === 1 || value === '1' || value === 'true'
const isCompletedStatus = (value: unknown) =>
  /^(c|cit|cot|completed|complete|done|completad[ao]|finalizad[ao]|cerrad[ao]|realizad[ao])$/.test(normalized(value))
const isCancelledStatus = (value: unknown) => /^(cancelled|canceled|cancelad[ao]|anulad[ao])$/.test(normalized(value))

const validEnd = (start: string, end: unknown) =>
  validCalendarDate(end) && new Date(end).getTime() > new Date(start).getTime() ? end : undefined

const dealFields = (deal: SupervidorNegociacionDTO) => ({
  title: deal.clientProspectName || `Negociación #${deal.number}`,
  sellerName: deal.sellerName,
  dealId: deal.number,
  deal
})

export const interactionActivity = (
  row: ApiRow,
  deal: SupervidorNegociacionDTO,
  kind: 'llamada-realizada' | 'visita-realizada'
): CalendarActivity | null => {
  const start = firstDate(row.fecha, row.Fecha, row.date, row.Date)

  if (!start) return null

  return {
    ...dealFields(deal),
    id: `${kind}-${deal.number}-${row.interactionId ?? row.InteractionId ?? `${start}-${text(row.objetivo)}`}`,
    kind,
    start,
    allDay: false,
    completed: true,
    subject: text(row.objetivo),
    conclusion: text(row.conclusion),
    responsibleName: text(row.nombreCreador)
  }
}

export const taskActivity = (row: ApiRow, deal: SupervidorNegociacionDTO): CalendarActivity | null => {
  const start = firstDate(row.initialDate, row.fechaInicio, row.limiteDate)

  if (!start) return null
  const dueAt = firstDate(row.limiteDate, row.fechaFin)
  const status = text(row.status ?? row.estado)

  return {
    ...dealFields(deal),
    id: `tarea-${deal.number}-${row.idTask ?? row.taskId ?? row.combinedTaskId ?? `${start}-${text(row.shortDescription)}`}`,
    kind: 'tarea',
    start,
    dueAt,
    allDay: !start.includes('T') || /T00:00(?::00(?:\.0+)?)?$/.test(start),
    completed: isCompletedStatus(status) || Number(row.percentageProsposal ?? row.avance ?? 0) >= 100,
    cancelled: isCancelledStatus(status),
    status,
    subject: text(row.combinedTaskId ?? row.taskName),
    description: text(row.shortDescription ?? row.taskDescription),
    responsibleName: text(row.responsibleName ?? row.responsableNombre)
  }
}

export const requestActivity = (row: ApiRow, deal: SupervidorNegociacionDTO): CalendarActivity | null => {
  if (row.isEnabled === false) return null
  const start = firstDate(row.executionDate, row.createdAt)

  if (!start) return null

  return {
    ...dealFields(deal),
    id: `solicitud-${deal.number}-${row.id ?? `${start}-${text(row.descriptionCorta)}`}`,
    kind: 'solicitud',
    start,
    allDay: false,
    completed: isCompletedStatus(row.status),
    cancelled: isCancelledStatus(row.status),
    status: text(row.status),
    subject: text(row.descriptionCorta),
    description: text(row.description),
    responsibleName: text(row.responsable?.name)
  }
}

export const agendaActivity = (row: ApiRow, scheduledCall = false): CalendarActivity | null => {
  if (row.IsEnabled === false || row.isEnabled === false) return null
  const start = firstDate(row.StarDate, row.starDate, row.StartDate, row.startDate, row.DateTime)

  if (!start) return null
  const type = normalized(row.AgendaType ?? row.agendaType ?? row.Type ?? row.type)
  const kind =
    scheduledCall || type === '3' || type.includes('llamada')
      ? 'llamada-agendada'
      : type === '1' || type.includes('visita') || type.includes('cita')
        ? 'visita-agendada'
        : 'cita'
  const title =
    text(row.ProspectName ?? row.prospectName ?? row.SubjectName) ||
    text(row.CompanyName ?? row.companyName) ||
    text(row.ContactName ?? row.contactName) ||
    text(row.AppoimentTitle ?? row.Title ?? row.title) ||
    ACTIVITY_TYPES[kind].label
  const id = row.AppoimentId ?? row.AppointmentId ?? row.Id ?? row.id
  const conclusion = text(row.Conclusion ?? row.conclusion)
  const status = text(row.Status ?? row.status)
  const end = validEnd(start, row.EndDate ?? row.endDate)

  return {
    id: `agenda-${id || `${kind}-${row.DealsId ?? row.DealId ?? ''}-${start}-${title}`}`,
    kind,
    title,
    start,
    end,
    dueAt: end || start,
    allDay: flag(row.AllDay ?? row.allDay),
    completed:
      flag(row.IsCompleted ?? row.isCompleted ?? row.IsClose ?? row.isClose) ||
      validCalendarDate(row.PushedEnd ?? row.pushedEnd) ||
      isCompletedStatus(status) ||
      !!conclusion,
    cancelled: isCancelledStatus(status),
    status,
    conclusion,
    subject: text(row.AppoimentTitle ?? row.Title ?? row.title),
    description: text(row.Description ?? row.description),
    sellerName: text(row.SellerName ?? row.sellerName ?? row.CreatorName),
    dealId: Number(row.DealsId ?? row.DealId ?? row.dealId) || undefined,
    agendaId: Number(id) || undefined,
    agendaRecord: row,
    activityStatus: normalized(row.ActivityStatus ?? row.activityStatus) || undefined
  }
}

export const presentationActivity = (presentation: PresentacionCalendarDTO): CalendarActivity | null => {
  const scheduled = validCalendarDate(presentation.StarDate)
  const start = firstDate(presentation.StarDate, presentation.CreatedAt)

  if (!start) return null
  const end = validEnd(start, presentation.EndDate)

  return {
    id: `presentacion-${presentation.Id || `${presentation.DealsId}-${presentation.ContactCode}-${start}`}`,
    kind: 'presentacion',
    title: presentation.CompanyName || presentation.ContactName || presentation.NameDeals || 'Presentación',
    start,
    end,
    dueAt: scheduled ? end || start : undefined,
    allDay: false,
    completed: !scheduled || !!presentation.Conclusion?.trim(),
    description: presentation.Description,
    conclusion: presentation.Conclusion || '',
    sellerName: presentation.SellerName,
    dealId: presentation.DealsId || undefined,
    presentation
  }
}

export const negotiationActivity = (deal: SupervidorNegociacionDTO): CalendarActivity | null => {
  if (!validCalendarDate(deal.closeDate)) return null

  return {
    ...dealFields(deal),
    id: `negociacion-${deal.number}`,
    kind: 'negociacion',
    start: deal.closeDate,
    allDay: false,
    completed: [6, 7, 8].includes(deal.phaseID),
    description: deal.description,
    status: deal.phase
  }
}

export const isActivityOverdue = (activity: CalendarActivity, now = new Date()) => {
  if (activity.completed || activity.cancelled || !validCalendarDate(activity.dueAt)) return false
  const deadline = parseCalendarDate(activity.dueAt)

  // Una fecha sin hora vence al terminar ese día en la zona local.
  if (!activity.dueAt.includes('T') || activity.allDay) {
    const [year, month, day] = activity.dueAt.slice(0, 10).split('-').map(Number)

    deadline.setFullYear(year, month - 1, day)
    deadline.setHours(23, 59, 59, 999)
  }

  return deadline.getTime() < now.getTime()
}

/** Indica si la llamada agendada se registró con el estado "Llamada realizada" (ActivityStatus de la agenda). */
const isCallMarkedDone = (activity: CalendarActivity) =>
  activity.kind === 'llamada-agendada' && activity.activityStatus === 'realizada' && !activity.cancelled

/**
 * Tipo con el que se muestra la actividad en el calendario.
 * Solo las llamadas agendadas registradas como "realizada" se ven como llamada realizada;
 * el resto sigue como llamada agendada.
 */
export const displayKind = (activity: CalendarActivity): ActivityKind =>
  isCallMarkedDone(activity) ? 'llamada-realizada' : activity.kind

export const activityTone = (activity: CalendarActivity, now = new Date()) => {
  if (isCallMarkedDone(activity)) return 'completed'
  if (isActivityOverdue(activity, now)) return 'overdue'
  if (activity.cancelled) return 'cancelled'
  if (activity.kind === 'llamada-agendada') return 'scheduled'
  if (activity.completed && activity.kind !== 'negociacion') return 'completed'

  return ACTIVITY_TYPES[activity.kind].tone
}

export const calendarEvent = (activity: CalendarActivity, now = new Date()): EventInput => ({
  id: activity.id,
  title: activity.title,
  start: activity.start,
  end: activity.end,
  allDay: activity.allDay,
  display: 'block',
  classNames: ['crm-calendar-event', `crm-calendar-event--${activityTone(activity, now)}`],
  extendedProps: { activity }
})

export const mergeActivities = (activities: Array<CalendarActivity | null>) => {
  const unique = new Map<string, CalendarActivity>()

  for (const activity of activities) {
    if (!activity) continue
    const previous = unique.get(activity.id)

    // El reporte de llamadas permite identificar las agendas cuyo detalle no incluye AgendaType.
    unique.set(
      activity.id,
      previous
        ? {
            ...previous,
            ...activity,
            kind: previous.kind === 'llamada-agendada' ? previous.kind : activity.kind,
            completed: previous.completed || activity.completed,
            conclusion: activity.conclusion || previous.conclusion,
            dealId: activity.dealId || previous.dealId,
            agendaId: activity.agendaId || previous.agendaId,
            activityStatus: activity.activityStatus || previous.activityStatus,

            // Conservamos los campos de ambas fuentes (reporte de llamadas y registro de la agenda).
            agendaRecord:
              previous.agendaRecord || activity.agendaRecord
                ? { ...previous.agendaRecord, ...activity.agendaRecord }
                : undefined
          }
        : activity
    )
  }

  return [...unique.values()]
}

export const activitiesInRange = (activities: CalendarActivity[], start: Date, end: Date) =>
  activities.filter(activity => {
    const from = parseCalendarDate(activity.start).getTime()
    const until = activity.end ? parseCalendarDate(activity.end).getTime() : from

    return from < end.getTime() && (until > start.getTime() || from >= start.getTime())
  })
