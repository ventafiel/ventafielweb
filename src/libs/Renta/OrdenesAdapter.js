import { GetOrdenes } from './ordenes'

const parseDate = value => {
    
  if (!value) return null

  const d = value instanceof Date ? value : new Date(value)

  return Number.isNaN(d.getTime()) ? null : d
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

      const startDate = parseDate(startDateRaw)
      const endDate = parseDate(endDateRaw)

      return {
        id: o.id ?? o.Id ?? o.ordenId ?? o.OrdenId ?? null,
        title: o.factura ?? o.Factura ?? o.notes ?? o.Notes ?? o.activoNombre ?? o.nombreActivo ?? o.title ?? o.nombre ?? o.Nombre ?? '',
        startDate: startDate ? startDate.toISOString() : startDateRaw ?? null,
        endDate: endDate ? endDate.toISOString() : endDateRaw ?? null,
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
