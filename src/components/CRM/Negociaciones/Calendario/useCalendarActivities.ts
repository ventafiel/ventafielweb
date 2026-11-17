'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  loadAgendaActivities,
  loadCalendarNegotiations,
  loadReportedActivities,
  loadSupervisionActivities
} from '@/libs/CRMApi/ActividadesCalendarApi'
import type { CalendarSession } from '@/libs/CRMApi/ActividadesCalendarApi'
import type { SupervidorNegociacionDTO } from '../SupervisionNegociaciones/SupervisionNegociacionesTable'
import { activitiesInRange, mergeActivities, negotiationActivity } from './calendarActivities'
import type { CalendarActivity } from './calendarActivities'

export type CalendarRange = { start: Date; end: Date; view: string }
type SourceState<T> = { data: T[]; errors: string[]; loading: boolean; scope?: string }
const empty = <T>(): SourceState<T> => ({ data: [], errors: [], loading: false })

export const useCalendarActivities = (session: CalendarSession | null, range: CalendarRange | null) => {
  const [revision, setRevision] = useState(0)
  const [negotiations, setNegotiations] = useState<SourceState<SupervidorNegociacionDTO>>(empty)
  const [details, setDetails] = useState<SourceState<CalendarActivity>>(empty)
  const [agenda, setAgenda] = useState<SourceState<CalendarActivity>>(empty)
  const [reports, setReports] = useState<SourceState<CalendarActivity>>(empty)
  const scope = session ? `${session.sellerId}|${session.currentUserId}|${session.companySelected}` : ''

  const startMonth = range ? new Date(range.start.getFullYear(), range.start.getMonth(), 1).getTime() : 0
  const lastDay = range ? new Date(range.end.getTime() - 1) : null
  const endMonth = lastDay ? new Date(lastDay.getFullYear(), lastDay.getMonth() + 1, 1).getTime() : 0
  const firstYear = startMonth ? new Date(startMonth).getFullYear() : 0
  const lastYear = endMonth ? new Date(endMonth - 1).getFullYear() : 0

  useEffect(() => {
    if (!session) return
    const controller = new AbortController()

    setNegotiations({ data: [], errors: [], loading: true, scope })
    setDetails(empty())
    loadCalendarNegotiations(session.sellerId, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setNegotiations({ data: result.deals, errors: result.errors, loading: false, scope })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setNegotiations({ data: [], errors: ['negociaciones'], loading: false, scope })
        }
      })

    return () => controller.abort()
  }, [session, scope, revision])

  useEffect(() => {
    if (!session || negotiations.scope !== scope || negotiations.loading || !negotiations.data.length) return
    const controller = new AbortController()

    setDetails({ data: [], errors: [], loading: true, scope })
    loadSupervisionActivities(negotiations.data, session, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setDetails({ data: result.activities, errors: result.errors, loading: false, scope })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDetails({ data: [], errors: ['actividades de supervisión'], loading: false, scope })
        }
      })

    return () => controller.abort()
  }, [session, scope, negotiations.scope, negotiations.data, negotiations.loading])

  useEffect(() => {
    if (!session || !startMonth || !endMonth) return
    const controller = new AbortController()

    setAgenda({ data: [], errors: [], loading: true, scope })
    loadAgendaActivities(session, new Date(startMonth), new Date(endMonth), controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setAgenda({ data: result.activities, errors: result.errors, loading: false, scope })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setAgenda({ data: [], errors: ['citas y visitas agendadas'], loading: false, scope })
        }
      })

    return () => controller.abort()
  }, [session, scope, startMonth, endMonth, revision])

  useEffect(() => {
    if (!session || !firstYear || !lastYear) return
    const controller = new AbortController()
    const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index)

    setReports({ data: [], errors: [], loading: true, scope })
    loadReportedActivities(session, years, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setReports({ data: result.activities, errors: result.errors, loading: false, scope })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setReports({ data: [], errors: ['presentaciones y llamadas agendadas'], loading: false, scope })
        }
      })

    return () => controller.abort()
  }, [session, scope, firstYear, lastYear, revision])

  const activities = useMemo(() => {
    const merged = mergeActivities([
      ...(reports.scope === scope ? reports.data : []),
      ...(agenda.scope === scope ? agenda.data : []),
      ...(details.scope === scope ? details.data : []),
      ...(negotiations.scope === scope ? negotiations.data.map(negotiationActivity) : [])
    ])

    return range ? activitiesInRange(merged, range.start, range.end) : merged
  }, [reports, agenda, details, negotiations, scope, range])

  const refresh = useCallback(() => setRevision(value => value + 1), [])

  return {
    deals: negotiations.scope === scope ? negotiations.data : [],
    activities,
    refresh,
    loading: [negotiations, details, agenda, reports].some(source => source.scope === scope && source.loading),
    errors: [
      ...new Set(
        [negotiations, details, agenda, reports].flatMap(source => (source.scope === scope ? source.errors : []))
      )
    ]
  }
}
