import {
  GetSupervisionNegociaciones,
  GetDetallesSupervisionNegociaciones,
  GetInternalServiceRequestsByDealId,
  getTasksDetailsObjectivesReport,
  GetEmployeeBySellerId,
  GetUserIDBySeller,
  getAllEmployees
} from './NegotiationsRequests'
import { GetAgendaByUser, GetAllAgendaDetails } from './CalendarRequestApi'
import { GetVendedoresVF } from './VendedoresRequest'
import { GetAllPresentacionesForYear } from './PresentacionesCalendarApi'
import { GetAllLlamadasAgendadasForYear } from './LlamadasAgendadasCalendarApi'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import {
  agendaActivity,
  calendarRows,
  interactionActivity,
  mergeActivities,
  presentationActivity,
  requestActivity,
  taskActivity
} from '@/components/CRM/Negociaciones/Calendario/calendarActivities'
import type { CalendarActivity } from '@/components/CRM/Negociaciones/Calendario/calendarActivities'

export type CalendarSession = {
  sellerId: number
  currentUserId: number
  departmentId: number
  companySelected: string
}

type ActivityResult = { activities: CalendarActivity[]; errors: string[] }
type Job<T> = { label: string; load: () => Promise<T[]> }

// Los detalles de supervisión son por negociación. Limitar la concurrencia evita
// abrir cientos de peticiones al seleccionar todos los vendedores.
export const runCalendarJobs = async <T>(jobs: Job<T>[], signal: AbortSignal, concurrency = 6) => {
  const data: T[] = []
  const errors = new Set<string>()
  let next = 0

  await Promise.all(
    Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
      while (!signal.aborted && next < jobs.length) {
        const job = jobs[next++]

        try {
          data.push(...(await job.load()))
        } catch {
          if (!signal.aborted) errors.add(job.label)
        }
      }
    })
  )

  return { data, errors: [...errors] }
}

export const loadCalendarNegotiations = async (sellerId: number, signal: AbortSignal) => {
  const jobs = [1, 2].map(state => ({
    label: state === 1 ? 'negociaciones abiertas' : 'negociaciones cerradas',
    load: async () => {
      const deals = new Map<number, SupervidorNegociacionDTO>()
      const pageSize = 200

      for (let page = 1; !signal.aborted; page++) {
        const response = await GetSupervisionNegociaciones(page, pageSize, 0, sellerId, state, null)
        const rows = calendarRows(response) as SupervidorNegociacionDTO[]
        const previousSize = deals.size

        rows.forEach(deal => {
          if (!sellerId || Number(deal.sellerId) === sellerId) deals.set(deal.number, deal)
        })

        // También protege contra endpoints que ignoren pageNumber.
        if (rows.length < pageSize || deals.size === previousSize) break
      }

      return [...deals.values()]
    }
  }))
  const result = await runCalendarJobs(jobs, signal, 2)
  const unique = new Map(result.data.map(deal => [deal.number, deal]))

  return { deals: [...unique.values()], errors: result.errors }
}

export const loadSupervisionActivities = async (
  deals: SupervidorNegociacionDTO[],
  session: CalendarSession,
  signal: AbortSignal
): Promise<ActivityResult> => {
  const jobs: Job<CalendarActivity | null>[] = []

  for (const deal of deals) {
    for (const [counter, type, kind] of [
      ['callings', 'LLAMADA', 'llamada-realizada'],
      ['visits', 'VISITA', 'visita-realizada']
    ] as const) {
      if (Number(deal[counter]) === 0) continue
      jobs.push({
        label: type === 'LLAMADA' ? 'llamadas realizadas' : 'visitas realizadas',
        load: async () =>
          calendarRows(await GetDetallesSupervisionNegociaciones(deal.number, type)).map(row =>
            interactionActivity(row, deal, kind)
          )
      })
    }

    if (Number(deal.tasks) !== 0) {
      jobs.push({
        label: 'tareas',
        load: async () =>
          calendarRows(
            await getTasksDetailsObjectivesReport({
              taskCode: 'TT',
              objectiveId: '3192',
              negotiationId: String(deal.number),
              prospectId: '0',
              customerCode: '',
              currentUserId: session.currentUserId,
              companySelected: session.companySelected
            })
          ).map(row => taskActivity(row, deal))
      })
    }

    if (Number(deal.requests) !== 0) {
      jobs.push({
        label: 'solicitudes',
        load: async () =>
          calendarRows(await GetInternalServiceRequestsByDealId(deal.number)).map(row => requestActivity(row, deal))
      })
    }
  }

  const result = await runCalendarJobs(jobs, signal)

  return { activities: mergeActivities(result.data), errors: result.errors }
}

export const loadAgendaActivities = async (
  session: CalendarSession,
  start: Date,
  end: Date,
  signal: AbortSignal
): Promise<ActivityResult> => {
  let employeeIds: number[]
  let userIds: number[]

  if (session.sellerId) {
    const sellerCode = String(session.sellerId).padStart(2, '0')
    const [employee, userId] = await Promise.all([GetEmployeeBySellerId(sellerCode), GetUserIDBySeller(sellerCode)])
    const id = Number(
      typeof employee === 'object'
        ? employee?.IDEmployee ?? employee?.IdEmployee ?? employee?.id ?? employee?.ID
        : employee
    )

    if (!id) throw new Error('No se pudo identificar al empleado del vendedor')
    employeeIds = [id]
    userIds = [Number(userId)].filter(id => id > 0)
  } else {
    const [employees, sellers] = await Promise.all([getAllEmployees(session.companySelected, 'ACT'), GetVendedoresVF()])

    employeeIds = calendarRows(employees)
      .map(employee => Number(employee.IDEmployee ?? employee.IdEmployee ?? employee.id ?? employee.ID))
      .filter(id => id > 0)
    userIds = calendarRows(sellers)
      .map(seller => Number(seller.usuarioid))
      .filter(id => id > 0)
  }

  const jobs: Job<Record<string, any>>[] = []
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1)

  while (cursor < end) {
    const year = cursor.getFullYear()
    const month = cursor.getMonth() + 1

    for (const idEmployee of new Set(employeeIds)) {
      jobs.push({
        label: 'citas y visitas agendadas',
        load: async () =>
          calendarRows(
            await GetAllAgendaDetails({
              year,
              month,
              idEmployee,
              departmentId: session.departmentId,
              currentUserId: session.currentUserId,
              companySelected: session.companySelected,
              signal
            })
          ).map(row => ({ ...row, AgendaType: row.AgendaType ?? row.agendaType ?? 1, calendarDetail: true }))
      })
    }

    cursor.setMonth(cursor.getMonth() + 1)
  }

  for (const userId of new Set(userIds)) {
    jobs.push({
      label: 'estados y tipos de las agendas',
      load: async () =>
        calendarRows(await GetAgendaByUser({ ...session, userId, signal })).map(row => ({ ...row, agendaRecord: true }))
    })
  }

  const result = await runCalendarJobs(jobs, signal)
  const detailsById = new Map(
    result.data.filter(row => row.calendarDetail).map(row => [Number(row.AppoimentId ?? row.AppointmentId), row])
  )
  const enrichedIds = new Set<number>()
  const activities = result.data
    .filter(
      row => row.agendaRecord && (Number(row.DealId ?? row.dealId) > 0 || detailsById.has(Number(row.Id ?? row.id)))
    )
    .map(row => {
      const id = Number(row.Id ?? row.id)
      const detail = detailsById.get(id)

      enrichedIds.add(id)

      return agendaActivity({
        ...detail,
        ...row,
        ProspectName: detail?.ProspectName || row.SubjectName,
        SellerName: detail?.SellerName
      })
    })

  for (const [id, row] of detailsById) {
    if (!enrichedIds.has(id)) activities.push(agendaActivity(row))
  }

  return { activities: mergeActivities(activities), errors: result.errors }
}

export const loadReportedActivities = async (
  session: CalendarSession,
  years: number[],
  signal: AbortSignal
): Promise<ActivityResult> => {
  const jobs = years.flatMap(year => [
    {
      label: 'presentaciones',
      load: async () =>
        (await GetAllPresentacionesForYear(year, session.sellerId, session.currentUserId)).map(presentationActivity)
    },
    {
      label: 'llamadas agendadas',
      load: async () =>
        (await GetAllLlamadasAgendadasForYear(year, session.sellerId, session.currentUserId)).map(row =>
          agendaActivity(row, true)
        )
    }
  ])
  const result = await runCalendarJobs(jobs, signal, 2)

  return { activities: mergeActivities(result.data), errors: result.errors }
}
