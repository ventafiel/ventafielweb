/**
 * Utilidades de fecha utilizadas por AgendarCita.tsx para llamadas y citas.
 * Trabajan con la zona horaria local del navegador, no con una zona fija.
 */

/** Prepara una fecha local como YYYY-MM-DD para el campo de fecha del formulario. */
export const localDateValue = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Prepara las fechas enviadas al backend en StarDate, EndDate y DateTime.
 * Conserva la hora local y agrega su desfase respecto a UTC: 2026-11-16T10:00:00-04:00.
 */
export const formatOffsetIso = (date: Date) => {
  const offset = date.getTimezoneOffset()
  const pad = (value: number) => String(Math.floor(Math.abs(value))).padStart(2, '0')

  // Ajustamos antes de usar toISOString, ya que ese método convierte la hora a UTC.
  const local = new Date(date.getTime() - offset * 60000).toISOString().slice(0, 19)

  return `${local}${offset > 0 ? '-' : '+'}${pad(offset / 60)}:${pad(offset % 60)}`
}

/**
 * Valida los datos del formulario y devuelve las fechas locales de inicio y fin.
 * @param date Fecha seleccionada en formato YYYY-MM-DD.
 * @param time Hora de inicio en formato HH:mm (24 horas); se ignora para todo el día.
 * @param duration Duración en minutos; se ignora para todo el día.
 * @param allDay Indica si la actividad ocupa el día completo.
 * @throws Error con un mensaje para mostrar en el formulario cuando los datos no son válidos.
 */
export const scheduleDates = (date: string, time: string, duration: number, allDay: boolean) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (!allDay && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) {
    throw new Error('Seleccione una fecha y hora válidas.')
  }
  const start = new Date(`${date}T${allDay ? '00:00' : time}:00`)

  // JavaScript corrige algunas fechas inexistentes; la comparación rechaza casos como el 30 de febrero.
  if (!Number.isFinite(start.getTime()) || localDateValue(start) !== date)
    throw new Error('Seleccione una fecha válida.')
  if (!allDay && (!Number.isFinite(duration) || duration <= 0)) throw new Error('Seleccione una duración válida.')

  const end = new Date(start)

  // Todo el día termina a medianoche del día siguiente (fin exclusivo del calendario).
  // Usamos un día local, que puede durar 23 o 25 horas si cambia el horario de verano.
  if (allDay) {
    end.setDate(end.getDate() + 1)
  } else {
    // Para actividades con hora, sumamos los minutos reales, aunque se cruce la medianoche.
    end.setTime(start.getTime() + duration * 60000)
  }

  return { start, end }
}
