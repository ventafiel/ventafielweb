import { addDays, addMonths, addYears, differenceInCalendarDays, format, isValid, parseISO, startOfISOWeek } from 'date-fns'

import type { ClientesTypes } from '@/types/apps/Shopping/ClientesTypes'

const calendarDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Santo_Domingo' })

const dateKey = (date: Date) => format(date, 'yyyy-MM-dd')
const yearKey = (year: number) => String(year).padStart(4, '0')

export type ReportView = 'month' | 'year'

export type ReportPoint = { date: string; total: number }

export type ReportPeriod = ReportPoint & { end: string; variation: number | null }

// Agrupa los perfiles por fecha de creación para calcular las tarjetas y el histórico.
export function getRegistrationData(users: Pick<ClientesTypes, 'fechaCreacion'>[], now = new Date()) {
    const today = calendarDate.format(now)
    const monthStart = today.slice(0, 7) + '-01'
    const weekStart = dateKey(startOfISOWeek(parseISO(today)))
    const daily = new Map<string, number>()
    let firstDate = today
    let undated = 0
    let month = 0
    let week = 0

    for (const { fechaCreacion } of users) {
        const parsed = typeof fechaCreacion === 'string' ? parseISO(fechaCreacion) : null

        if (!fechaCreacion || !parsed || !isValid(parsed) || !/^\d{4}-\d{2}-\d{2}/.test(fechaCreacion)) {
            undated++
            continue
        }

        // SQL timestamps without an offset already use the business calendar.
        const date = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/i.test(fechaCreacion.slice(10))
            ? calendarDate.format(parsed)
            : fechaCreacion.slice(0, 10)

        if (date > today) {
            undated++
            continue
        }

        daily.set(date, (daily.get(date) ?? 0) + 1)
        if (date < firstDate) firstDate = date
        if (date >= monthStart) month++
        if (date >= weekStart) week++
    }

    const hasDatedData = users.length === 0 || daily.size > 0

    return {
        today,
        firstDate,
        daily,
        undated,
        hasDatedData,
        counts: {
            total: users.length,
            month: hasDatedData ? month : undefined,
            week: hasDatedData ? week : undefined,
            today: hasDatedData ? daily.get(today) ?? 0 : undefined
        }
    }
}

export type RegistrationData = ReturnType<typeof getRegistrationData>

function dailyPoints(daily: ReadonlyMap<string, number>, start: Date, end: string) {
    const points: ReportPoint[] = []

    for (let day = start, key = dateKey(day); key <= end; day = addDays(day, 1), key = dateKey(day)) {
        points.push({ date: key, total: daily.get(key) ?? 0 })
    }

    return points
}

// En un mes o año en curso, compara únicamente los días equivalentes del período anterior.
export function getReportPeriods(data: RegistrationData, view: ReportView, year: number): ReportPeriod[] {
    const shift = view === 'month' ? addMonths : addYears
    const firstYear = view === 'month' ? year : Math.max(Number(data.firstDate.slice(0, 4)), year - 4)
    const first = parseISO(`${yearKey(firstYear)}-01-01`)
    const last = `${yearKey(year)}-12-31`
    const cutoff = data.today < last ? data.today : last
    const periods: ReportPeriod[] = []

    for (let start = first, date = dateKey(start); date <= cutoff; start = shift(start, 1), date = dateKey(start)) {
        const fullEnd = dateKey(addDays(shift(start, 1), -1))
        const end = fullEnd < cutoff ? fullEnd : cutoff
        const days = dailyPoints(data.daily, start, end)
        const total = days.reduce((sum, day) => sum + day.total, 0)
        const prevStart = shift(start, -1)
        const prevFullEnd = dateKey(addDays(start, -1))
        const prevElapsedEnd = dateKey(addDays(prevStart, differenceInCalendarDays(parseISO(end), start)))
        const prevEnd = end === fullEnd || prevFullEnd < prevElapsedEnd ? prevFullEnd : prevElapsedEnd
        const prevTotal = dailyPoints(data.daily, prevStart, prevEnd).reduce((sum, day) => sum + day.total, 0)

        periods.push({ date, end, total, variation: prevTotal === 0 ? null : (total - prevTotal) / prevTotal })
    }

    return periods
}

export function getRecentMonthlyPeriods(data: RegistrationData) {
    const year = Number(data.today.slice(0, 4))

    return [...getReportPeriods(data, 'month', year - 1), ...getReportPeriods(data, 'month', year)].slice(-12)
}

// Incluye los días sin registros para que el promedio y el mínimo cubran todo el período.
export function getReportDetail(data: RegistrationData, period: ReportPeriod) {
    const daily = dailyPoints(data.daily, parseISO(period.date), period.end)
    const months = new Map<string, number>()
    let max = daily[0]
    let min = daily[0]

    for (const day of daily) {
        const month = day.date.slice(0, 7)

        months.set(month, (months.get(month) ?? 0) + day.total)
        if (day.total > max.total) max = day
        if (day.total < min.total) min = day
    }

    return {
        daily,
        monthly: Array.from(months, ([date, total]) => ({ date, total })),
        average: period.total / daily.length,
        max,
        min
    }
}
