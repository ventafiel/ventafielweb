// Utility to combine a time string (e.g. '14:30') and a date (e.g. Date or string) into a DateTime string (ISO format)
export function formatTimeToDateTime(time: string, date: string | Date): string {
  const baseDate = typeof date === 'string' ? new Date(date) : date

  if (!time || isNaN(baseDate.getTime())) return ''
  const [hours, minutes] = time.split(':').map(Number)

  baseDate.setHours(hours)
  baseDate.setMinutes(minutes)
  baseDate.setSeconds(0)
  baseDate.setMilliseconds(0)
  
  return baseDate.toISOString()
}