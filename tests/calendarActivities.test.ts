import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  activitiesInRange,
  activityTone,
  agendaActivity,
  calendarEvent,
  interactionActivity,
  isActivityOverdue,
  mergeActivities,
  negotiationActivity,
  parseCalendarDate,
  presentationActivity,
  requestActivity,
  taskActivity
} from '../src/components/CRM/Negociaciones/Calendario/calendarActivities'
import type { SupervidorNegociacionDTO } from '../src/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'
import type { PresentacionCalendarDTO } from '../src/libs/CRMApi/PresentacionesCalendarApi'
import {
  loadAgendaActivities,
  loadCalendarNegotiations,
  loadReportedActivities,
  loadSupervisionActivities,
  runCalendarJobs
} from '../src/libs/CRMApi/ActividadesCalendarApi'

const deal = {
  number: 42,
  clientProspectName: 'Casa Tuva, SRL',
  sellerId: '09',
  sellerName: 'Vendedor',
  phaseID: 1,
  callings: 1,
  visits: 1,
  tasks: 1,
  requests: 1,
  closeDate: '2026-11-30T14:00:00'
} as SupervidorNegociacionDTO
const now = new Date('2026-11-15T12:00:00')

test('performed interactions remain completed even when their dates are in the past', () => {
  for (const kind of ['llamada-realizada', 'visita-realizada'] as const) {
    const activity = interactionActivity(
      { interactionId: 1, fecha: '2026-11-03T10:00:00', objetivo: 'Venta', conclusion: 'Contacto' },
      deal,
      kind
    )!

    assert.equal(activity.title, deal.clientProspectName)
    assert.equal(activity.dealId, 42)
    assert.equal(activityTone(activity, now), 'completed')
    assert.equal(isActivityOverdue(activity, now), false)
  }
})

test('appointments and scheduled calls use their real type, time and end date', () => {
  const row = {
    AppoimentId: 15,
    ProspectName: 'Cliente',
    AgendaType: 3,
    StarDate: '2026-11-20T14:30:00-04:00',
    EndDate: '2026-11-20T15:00:00-04:00'
  }
  const activity = agendaActivity(row)!

  assert.equal(activity.kind, 'llamada-agendada')
  assert.equal(activity.start, row.StarDate)
  assert.equal(activity.end, row.EndDate)
  assert.equal(activityTone(activity, now), 'scheduled')
  const callWithConclusion = agendaActivity({ ...row, Conclusion: 'Seguimiento de llamada' })!

  assert.equal(callWithConclusion.completed, true)
  assert.equal(activityTone(callWithConclusion, now), 'scheduled')
  assert.ok(calendarEvent(callWithConclusion, now).classNames?.includes('crm-calendar-event--scheduled'))
  assert.equal(agendaActivity({ ...row, AgendaType: 1 })!.kind, 'visita-agendada')
})

test('only unfinished scheduled activities become overdue', () => {
  const row = { Id: 5, AgendaType: 1, StarDate: '2026-11-10T14:00:00' }

  assert.equal(activityTone(agendaActivity(row)!, now), 'overdue')
  assert.equal(activityTone(agendaActivity({ ...row, Conclusion: 'Realizada' })!, now), 'completed')
  assert.equal(activityTone(agendaActivity({ ...row, IsClose: true })!, now), 'completed')
  assert.equal(activityTone(agendaActivity({ ...row, PushedEnd: '2026-11-10T15:00:00' })!, now), 'completed')
  assert.equal(isActivityOverdue(agendaActivity({ ...row, Status: 'Cancelada' })!, now), false)
})

test('placeholder dates are ignored and zero-duration events do not acquire a fake end', () => {
  assert.equal(agendaActivity({ StarDate: '0001-01-01T00:00:00' }), null)
  assert.equal(interactionActivity({ fecha: 'invalid' }, deal, 'llamada-realizada'), null)
  const activity = agendaActivity({ Id: 2, StarDate: '2026-11-20T12:00:00', EndDate: '2026-11-20T12:00:00' })!

  assert.equal(activity.end, undefined)
  assert.equal(agendaActivity({ ...activity, StarDate: activity.start, IsEnabled: false }), null)
})

test('presentation dates take priority over creation dates, including records created in another year', () => {
  const presentation = {
    Id: 9,
    CompanyName: 'Empresa',
    CreatedAt: '2025-12-01T10:00:00',
    StarDate: '2026-11-20T10:00:00'
  } as PresentacionCalendarDTO

  assert.equal(presentationActivity(presentation)!.start, presentation.StarDate)
  const historical = presentationActivity({ ...presentation, StarDate: '0001-01-01T00:00:00' })!

  assert.equal(historical.start, presentation.CreatedAt)
  assert.equal(historical.completed, true)
  assert.equal(isActivityOverdue(historical, now), false)
})

test('completed task status codes and completion percentages prevent false overdue flags', () => {
  const row = { idTask: 12, initialDate: '2026-11-01', limiteDate: '2026-11-10', shortDescription: 'Configurar' }

  for (const status of ['C', 'CIT', 'COT', 'Completada', 'Finalizada']) {
    assert.equal(isActivityOverdue(taskActivity({ ...row, status }, deal)!, now), false)
  }

  assert.equal(isActivityOverdue(taskActivity({ ...row, status: 'OoT' }, deal)!, now), true)
  assert.equal(isActivityOverdue(taskActivity({ ...row, percentageProsposal: 100 }, deal)!, now), false)
})

test('all-day deadlines remain pending until the end of the local day', () => {
  const activity = taskActivity({ idTask: 1, initialDate: '2026-11-15', limiteDate: '2026-11-15' }, deal)!

  assert.equal(isActivityOverdue(activity, new Date(2026, 10, 15, 23, 59)), false)
  assert.equal(isActivityOverdue(activity, new Date(2026, 10, 16, 0, 0)), true)
  assert.equal(parseCalendarDate('2026-11-15').getDate(), 15)
})

test('service requests use execution dates without inventing deadlines or interpreting unknown numeric statuses', () => {
  const activity = requestActivity(
    { id: 55, createdAt: '2026-10-01T10:00:00', executionDate: '2026-11-12T09:00:00', statusId: 5 },
    deal
  )!

  assert.equal(activity.start, '2026-11-12T09:00:00')
  assert.equal(activity.dueAt, undefined)
  assert.equal(isActivityOverdue(activity, now), false)
  assert.equal(requestActivity({ isEnabled: false, createdAt: activity.start }, deal), null)
})

test('the call report and agenda details merge into one event while preserving completion', () => {
  const report = agendaActivity({ Id: 19, StarDate: '2026-11-10T09:00:00', Conclusion: 'Contacto' }, true)!
  const detail = agendaActivity({ AppoimentId: 19, StarDate: report.start, ProspectName: 'Cliente', AgendaType: 1 })!
  const merged = mergeActivities([report, detail, detail])

  assert.equal(merged.length, 1)
  assert.equal(merged[0].kind, 'llamada-agendada')
  assert.equal(merged[0].completed, true)
  assert.equal(merged[0].title, 'Cliente')
})

test('visible intervals include overlapping events and exclude the exclusive end', () => {
  const a = agendaActivity({ Id: 1, StarDate: '2026-10-31T23:00:00', EndDate: '2026-11-01T01:00:00' })!
  const b = agendaActivity({ Id: 2, StarDate: '2026-11-01' })!
  const c = agendaActivity({ Id: 3, StarDate: '2026-12-01' })!

  assert.deepEqual(
    activitiesInRange([a, b, c], new Date(2026, 10, 1), new Date(2026, 11, 1)).map(item => item.id),
    ['agenda-1', 'agenda-2']
  )
})

test('negotiation close dates remain single events with their original details', () => {
  const activity = negotiationActivity(deal)!
  const event = calendarEvent(activity, now)

  assert.equal(event.end, undefined)
  assert.equal(event.extendedProps?.activity.deal, deal)
})

test('request concurrency is bounded and one failed source does not discard other results', async () => {
  let active = 0
  let maxActive = 0
  const jobs = Array.from({ length: 15 }, (_, index) => ({
    label: index === 3 ? 'tareas' : 'llamadas',
    load: async () => {
      active++
      maxActive = Math.max(maxActive, active)
      await new Promise(resolve => setTimeout(resolve, 1))
      active--
      if (index === 3) throw new Error('HTTP 500')

      return [index]
    }
  }))
  const result = await runCalendarJobs(jobs, new AbortController().signal, 3)

  assert.equal(maxActive, 3)
  assert.equal(result.data.length, 14)
  assert.deepEqual(result.errors, ['tareas'])
})

test('aborting a previous seller stops queuing more requests', async () => {
  const controller = new AbortController()
  let started = 0
  const jobs = Array.from({ length: 12 }, () => ({
    label: 'calls',
    load: async () => {
      started++
      controller.abort()

      return [1]
    }
  }))

  await runCalendarJobs(jobs, controller.signal, 2)
  assert.equal(started, 1)
})

// Ninguna prueba de integración realiza tráfico real ni crea registros.
const withApi = async (respond: (url: URL) => unknown, run: () => Promise<void>) => {
  const originalFetch = globalThis.fetch
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')

  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => '"test-token"' } })
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input))
    const isAuth = url.pathname.toLowerCase().endsWith('/auth/login')

    if (!isAuth) assert.equal((init?.headers as Record<string, string>).Authorization, 'Bearer test-token')
    const body = isAuth ? { token: 'test-token' } : respond(url)

    return { ok: true, status: 200, json: async () => body } as Response
  }

  try {
    await run()
  } finally {
    globalThis.fetch = originalFetch
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  }
}

test('supervision loads both open and closed negotiations and follows pagination', async () => {
  const pages: string[] = []

  await withApi(
    url => {
      assert.ok(url.pathname.endsWith('GetSupervisionNegociaciones'))
      assert.equal(url.searchParams.get('year'), '0')
      const state = url.searchParams.get('OpenOrClosed')!
      const page = Number(url.searchParams.get('pageNumber'))

      pages.push(`${state}-${page}`)

      return state === '1' && page === 1
        ? Array.from({ length: 200 }, (_, index) => ({ ...deal, number: index + 1 }))
        : [{ ...deal, number: state === '2' ? 300 : 201 }]
    },
    async () => {
      const result = await loadCalendarNegotiations(9, new AbortController().signal)

      assert.equal(result.deals.length, 202)
      assert.deepEqual(pages.sort(), ['1-1', '1-2', '2-1'])
      assert.deepEqual(result.errors, [])
    }
  )
})

test('supervision activities consult the same detail APIs and map all four activity types', async () => {
  await withApi(
    url => {
      if (url.pathname.endsWith('GetDetallesSupervisionNegociaciones')) {
        assert.equal(url.searchParams.get('negociacionNumber'), '42')

        return [{ interactionId: url.searchParams.get('tipo') === 'LLAMADA' ? 1 : 2, fecha: '2026-11-12T10:00:00' }]
      }
      if (url.pathname.endsWith('GetTasksDetailsObjectivesReport'))
        return [{ idTask: 1, initialDate: '2026-11-12', limiteDate: '2026-11-20' }]
      if (url.pathname.endsWith('GetInternalServiceRequestsByDealId'))
        return [{ id: 3, createdAt: '2026-11-12T09:00:00' }]
      throw new Error(`Unexpected endpoint: ${url.pathname}`)
    },
    async () => {
      const result = await loadSupervisionActivities(
        [deal],
        { sellerId: 9, currentUserId: 10, departmentId: 32, companySelected: 'TB' },
        new AbortController().signal
      )

      assert.deepEqual(result.activities.map(item => item.kind).sort(), [
        'llamada-realizada',
        'solicitud',
        'tarea',
        'visita-realizada'
      ])
      assert.deepEqual(result.errors, [])
    }
  )
})

test('agenda enrichment uses the seller employee ID and preserves actual type and closure', async () => {
  const months: string[] = []

  await withApi(
    url => {
      if (url.pathname.endsWith('GetEmployeeBySellerId')) {
        assert.equal(url.searchParams.get('sellerId'), '09')

        return 123
      }
      if (url.pathname.endsWith('GetUserIDBySeller')) return 99
      if (url.pathname.endsWith('GetAllAgendaDetails')) {
        assert.equal(url.searchParams.get('IdEmployee'), '123')
        months.push(`${url.searchParams.get('Year')}-${url.searchParams.get('Month')}`)

        return [{ AppoimentId: 5, ProspectName: 'Empresa', StarDate: '2026-11-12T10:00:00' }]
      }
      if (url.pathname.endsWith('getByuser')) {
        assert.equal(url.searchParams.get('UserId'), '99')

        return [{ Id: 5, AgendaType: 3, StarDate: '2026-11-12T10:00:00', AllDay: false, IsClose: true, DealId: 42 }]
      }
      throw new Error(`Unexpected endpoint: ${url.pathname}`)
    },
    async () => {
      const result = await loadAgendaActivities(
        { sellerId: 9, currentUserId: 10, departmentId: 32, companySelected: 'TB' },
        new Date(2026, 10, 1),
        new Date(2027, 0, 1),
        new AbortController().signal
      )

      assert.deepEqual(months.sort(), ['2026-11', '2026-12'])
      assert.equal(result.activities.length, 1)
      assert.equal(result.activities[0].title, 'Empresa')
      assert.equal(result.activities[0].kind, 'llamada-agendada')
      assert.equal(result.activities[0].completed, true)
      assert.equal(result.activities[0].dealId, 42)
      assert.deepEqual(result.errors, [])
    }
  )
})

test('reports load every visible year and distinguish presentations from scheduled calls', async () => {
  const requests: string[] = []

  await withApi(
    url => {
      const year = Number(url.searchParams.get('year'))
      const kind = url.searchParams.get('Deteals')!

      requests.push(`${kind}-${year}`)
      if (url.pathname.endsWith('DealReportByCotizaciones')) return [{ SalesCode: 9, january: 1 }]
      if (url.pathname.endsWith('DealReportByCotizacionesDetals')) {
        return [
          {
            Id: year,
            AppoimentId: kind === 'Llamadas Agendadas' ? year : null,
            CompanyName: 'Empresa',
            CreatedAt: `${year}-01-01T10:00:00`,
            StarDate: `${year}-01-03T14:00:00`
          }
        ]
      }
      throw new Error(`Unexpected endpoint: ${url.pathname}`)
    },
    async () => {
      const result = await loadReportedActivities(
        { sellerId: 9, currentUserId: 10, departmentId: 32, companySelected: 'TB' },
        [2026, 2027],
        new AbortController().signal
      )

      assert.equal(result.activities.length, 4)
      assert.equal(result.activities.filter(item => item.kind === 'llamada-agendada').length, 2)
      assert.equal(result.activities.filter(item => item.kind === 'presentacion').length, 2)
      assert.equal(requests.length, 8)
      assert.ok(requests.includes('Presentaciones-2027'))
      assert.deepEqual(result.errors, [])
    }
  )
})
