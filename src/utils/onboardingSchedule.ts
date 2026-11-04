import type { OnboardingContent } from '@/types/apps/Shopping/OnboardingTypes'

export function toLocalDateTime(value?: string | null): string {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const pad = (part: number) => String(part).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function getScheduleDates(temporary: boolean, from: string, to: string) {
  if (!temporary) return { fechaDesde: null, fechaHasta: null }
  if (!from || !to) throw new Error('Selecciona la fecha y hora de inicio y fin.')

  const start = new Date(from)
  const end = new Date(to)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Las fechas y horas no son válidas.')
  }

  if (end <= start) throw new Error('La fecha y hora final deben ser posteriores al inicio.')

  // Convierte la hora del dispositivo a UTC antes de enviarla al backend.
  return { fechaDesde: start.toISOString(), fechaHasta: end.toISOString() }
}

export function getOnboardingStatus(
  promotion: Pick<OnboardingContent, 'isEnable' | 'fechaDesde' | 'fechaHasta'>,
  now = Date.now()
) {
  if (!promotion.isEnable) return 'Inactivo'
  if (promotion.fechaHasta && new Date(promotion.fechaHasta).getTime() <= now) return 'Finalizado'
  if (promotion.fechaDesde && new Date(promotion.fechaDesde).getTime() > now) return 'Programado'

  return 'Activo'
}

export function formatScheduleDate(value: string | null | undefined): string {
  if (!value) return ''

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('es', { dateStyle: 'short', timeStyle: 'short' }).format(date)
}
