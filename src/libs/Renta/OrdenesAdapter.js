import { GetOrdenes } from './ordenes'

const padDatePart = value => String(value).padStart(2, '0')

const formatLocalDateTime = date => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null

  return [
    date.getFullYear(),
    padDatePart(date.getMonth() + 1),
    padDatePart(date.getDate())
  ].join('-') + `T${padDatePart(date.getHours())}:${padDatePart(date.getMinutes())}:${padDatePart(date.getSeconds())}`
}

const normalizeCalendarDate = value => {
  if (!value) return null

  if (value instanceof Date) return formatLocalDateTime(value)

  const raw = String(value).trim()

  if (!raw) return null

  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)

  if (hasTimezone) {
    const parsed = new Date(raw)

    return formatLocalDateTime(parsed) ?? raw
  }

  return raw.replace(' ', 'T')
}

/**
 * Devuelve un arreglo con la forma mínima que usa el calendario para renderizar.
 * Mantiene nombres compatibles con `GetReservaciones` (startDate, endDate, articulo, eventId...).
 * Este adaptador convierte la respuesta del backend al formato que necesita el calendario,
 * para no mezclar la lógica de la API dentro de la vista.
 */
export const GetOrdenesEvents = async empresaId => {
  try {
    const resp = await GetOrdenes(empresaId)

    const ordenes = Array.isArray(resp) ? resp : []

    return ordenes.map(o => {
      const startDateRaw =
        o.startDate ?? o.StartDate ?? o.fechaInicio ?? o.FechaInicio ?? o.inicio ?? o.start ?? o.Desde ?? o.desde ?? o.Fecha ?? o.fecha


      const endDateRaw = o.endDate ?? o.EndDate ?? o.fechaFin ?? o.FechaFin ?? o.fin ?? o.end ?? o.Hasta ?? o.hasta

      return {
        id: o.id ?? o.Id ?? o.ordenId ?? o.OrdenId ?? null,
        title: o.factura ?? o.Factura ?? o.notes ?? o.Notes ?? o.activoNombre ?? o.nombreActivo ?? o.title ?? o.nombre ?? o.Nombre ?? '',
        startDate: normalizeCalendarDate(startDateRaw),
        endDate: normalizeCalendarDate(endDateRaw),
        allDay: o.allDay ?? o.AllDay ?? false,
        eventType: o.eventType ?? o.categoriaName ?? o.categoria ?? o.estado ?? '',
        categoriaName: o.categoriaName ?? o.categoria ?? o.eventType ?? o.estado ?? '',
        categoriaId: o.categoriaId ?? o.CategoriaId ?? o.categoriaActivoId ?? o.CategoriaActivoId ?? null,
        articulo: o.activoId ?? o.Articulo ?? o.activo ?? null,
        categoria: o.categoriaName ?? o.categoria ?? o.eventType ?? o.estado ?? '',
        activoNombre: o.activoNombre ?? o.nombreActivo ?? o.title ?? o.nombre ?? o.Nombre ?? '',
        usuarioReserva: o.usuarioReserva ?? o.UsuarioReserva ?? o.clienteId ?? o.ClienteId ?? o.usuarioId ?? o.UsuarioId ?? null,
        clienteId: o.clienteId ?? o.ClienteId ?? o.usuarioReserva ?? o.UsuarioReserva ?? null,
        monto: o.monto ?? o.Monto ?? o.precio ?? o.Precio ?? 0,
        descuento: o.descuento ?? o.Descuento ?? 0,
        modalidad: o.modalidad ?? o.Modalidad ?? 'Horas',
        tiempoRenta: o.tiempoRenta ?? o.TiempoRenta ?? 0,
        eventId: o.eventId ?? o.ordenId ?? o.OrdenId ?? null,
        description: o.notes ?? o.Notes ?? o.description ?? o.descripcion ?? '',
        factura: o.factura ?? o.Factura ?? '',
        notes: o.notes ?? o.Notes ?? '',

        // campos opcionales que pueden ayudar al mapeo en CalendarWrapper
        sucursalId: o.sucursalId ?? o.SucursalId ?? undefined,
        isEnable: o.isEnable ?? o.IsEnable ?? true
      }
    })
  } catch (error) {
    throw error
  }
}

export default GetOrdenesEvents
