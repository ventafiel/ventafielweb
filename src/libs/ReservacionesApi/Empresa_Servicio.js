import { ReservacionesApi } from '../ApiConfi'

const toIso8601LocalDateTime = value => {
  const formatFromDate = dateObj => {
    const year = dateObj.getFullYear()
    const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    const day = String(dateObj.getDate()).padStart(2, '0')
    const hours = String(dateObj.getHours()).padStart(2, '0')
    const minutes = String(dateObj.getMinutes()).padStart(2, '0')
    const seconds = String(dateObj.getSeconds()).padStart(2, '0')

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return formatFromDate(value)
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    const numericDate = new Date(value)

    if (!Number.isNaN(numericDate.getTime())) return formatFromDate(numericDate)
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()

    if (!trimmed) return null

    const normalized = trimmed.replace(' ', 'T')
    const isoWithoutSeconds = normalized.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})$/)

    if (isoWithoutSeconds) return `${isoWithoutSeconds[1]}:00`

    const isoWithSeconds = normalized.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})/)

    if (isoWithSeconds) return isoWithSeconds[1]

    const parsed = new Date(trimmed)

    if (!Number.isNaN(parsed.getTime())) return formatFromDate(parsed)
  }

  return null
}

export const GetSucursales = async params => {
  try {
    const token = localStorage.getItem('Token')
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId ?? params.EmpresaId ?? params.empresaid : params
    const url = `${ReservacionesApi}/Services/GetSucursal?empresaid=${empresaId}`

    const response = await fetch(url, {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token?.slice(1, -1)}` } : undefined
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetServices = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId ?? params.EmpresaId ?? params.empresaid : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Services/GetServices?empresaId=${empresaId}${sucursalQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetService = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId ?? params.EmpresaId ?? params.empresaid : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Services/GetServicesFiltro?empresaId=${empresaId}${sucursalQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetDisponibilidad = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId : params
    const sucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const hasSucursalFilter = typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${sucursalId}` : ''

    const response = await fetch(`${ReservacionesApi}/Reservas/GetDisponibilidad?empresaid=${empresaId}${sucursalQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetDisponibilidadServicioProfesional = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.EmpresaId ?? params.empresaId ?? params.empresaid : params
    const rawSucursalId = isObjectParams ? (params.SucursalId ?? params.sucursalId) : undefined
    const servicioId = isObjectParams ? (params.ServicioId ?? params.servicioId ?? params.EventType ?? params.articulo) : undefined
    const operarioId = isObjectParams ? (params.OperarioId ?? params.operarioId ?? params.Operador ?? params.operadorId) : undefined
    const fechaRaw = isObjectParams ? (params.Fecha ?? params.fecha ?? params.StartDate ?? params.startDate) : undefined
    const fecha = toIso8601LocalDateTime(fechaRaw)

    if (!empresaId || !servicioId || !operarioId || !fecha) {
      return { slots: [] }
    }

    const requestBody = {
      EmpresaId: empresaId,
      ServicioId: Number(servicioId),
      OperarioId: Number(operarioId),
      Fecha: fecha
    }

    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0

    if (hasSucursalFilter) {
      requestBody.SucursalId = Number(rawSucursalId)
    }

    const response = await fetch(`${ReservacionesApi}/Reservas/GetDisponibilidadServicioProfesional`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateServices = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Services/CreateServices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Id: params.Id,
        EmpresaId: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        empresaid: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
        nombre: params.Nombre,
        descripcion: params.Descripcion,
        duracion: params.Duracion,
        fechaCreacion: new Date(),
        precio: params.Precio,
        unidad: params.Unidad,
        imagenUrl: params.imagenUrl
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateServices = async params => {
  try {
    await fetch(`${ReservacionesApi}/Services/UpdateServices`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Id: params.Id,
        EmpresaId: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        empresaid: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
        nombre: params.Nombre,
        descripcion: params.Descripcion,
        duracion: params.Duracion,
        unidad: params.Unidad,
        fechaCreacion: new Date(),
        precio: params.Precio,
        imagenUrl: params.imagenUrl
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateDisponibilidad = async (empresaId, horario, disponibilidad, sucursalId) => {
  try {
    const response = await fetch(`${ReservacionesApi}/Reservas/CreateDisponibilidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaId: empresaId,
        sucursalId: typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined,
        horario: {
          empresaID: empresaId,
          sucursalId: typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined,
          horaInicio_Lunes: horario.HoraInicio_Lunes,
          horaFin_Lunes: horario.HoraFin_Lunes,
          horaInicio_Martes: horario.HoraInicio_Martes,
          horaFin_Martes: horario.HoraFin_Martes,
          horaInicio_Miercoles: horario.HoraInicio_Miercoles,
          horaFin_Miercoles: horario.HoraFin_Miercoles,
          horaInicio_Jueves: horario.HoraInicio_Jueves,
          horaFin_Jueves: horario.HoraFin_Jueves,
          horaInicio_Viernes: horario.HoraInicio_Viernes,
          horaFin_Viernes: horario.HoraFin_Viernes,
          horaInicio_Sabado: horario.HoraInicio_Sabado,
          horaFin_Sabado: horario.HoraFin_Sabado,
          horaInicio_Domingo: horario.HoraInicio_Domingo,
          horaFin_Domingo: horario.HoraFin_Domingo
        },
        disponibilidad: {
          empresaID: empresaId,
          sucursalId: typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined,
          lunes: disponibilidad.Lunes,
          martes: disponibilidad.Martes,
          miercoles: disponibilidad.Miercoles,
          jueves: disponibilidad.Jueves,
          viernes: disponibilidad.Viernes,
          sabado: disponibilidad.Sabado,
          domingo: disponibilidad.Domingo
        }
      })
    })

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateDisponibilidad = async (empresaId, horario, disponibilidad, usuarioid, sucursalId) => {
  try {
    const response = await fetch(`${ReservacionesApi}/Reservas/UpdateDisponibilidad`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        horario: {
          empresaID: empresaId,
          sucursalId: typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined,
          usuarioid: usuarioid,
          horaInicio_Lunes: horario.HoraInicio_Lunes,
          horaFin_Lunes: horario.HoraFin_Lunes,
          horaInicio_Martes: horario.HoraInicio_Martes,
          horaFin_Martes: horario.HoraFin_Martes,
          horaInicio_Miercoles: horario.HoraInicio_Miercoles,
          horaFin_Miercoles: horario.HoraFin_Miercoles,
          horaInicio_Jueves: horario.HoraInicio_Jueves,
          horaFin_Jueves: horario.HoraFin_Jueves,
          horaInicio_Viernes: horario.HoraInicio_Viernes,
          horaFin_Viernes: horario.HoraFin_Viernes,
          horaInicio_Sabado: horario.HoraInicio_Sabado,
          horaFin_Sabado: horario.HoraFin_Sabado,
          horaInicio_Domingo: horario.HoraInicio_Domingo,
          horaFin_Domingo: horario.HoraFin_Domingo
        },
        disponibilidad: {
          empresaID: empresaId,
          sucursalId: typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined,
          lunes: disponibilidad.Lunes,
          martes: disponibilidad.Martes,
          miercoles: disponibilidad.Miercoles,
          jueves: disponibilidad.Jueves,
          viernes: disponibilidad.Viernes,
          sabado: disponibilidad.Sabado,
          domingo: disponibilidad.Domingo
        }
      })
    })

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteService = async params => {
  try {
    await fetch(
      `${ReservacionesApi}/Services/DeleteServices?EmpresaId=${params.EmpresaId}&ServicioId=${params.ServicioId}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE'
      }
    )

    return true
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteMesas = async params => {
  try {
    const empresaId = params.EmpresaId ?? params.empresaid ?? params.empresaId
    const reservationId = params.ServicioId ?? params.reservationid ?? params.reservationId
    const usuarioId = params.usuarioid ?? params.usuarioId
    const sucursalId = params.SucursalId ?? params.sucursalId
    const hasSucursalFilter = sucursalId !== undefined && sucursalId !== null && String(sucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(sucursalId)}` : ''

    const response = await fetch(
      `${ReservacionesApi}/Reservas/DeleteMesas?empresaid=${empresaId}&reservationid=${reservationId}&usuarioid=${usuarioId}${sucursalQuery}`,
      {
        method: 'DELETE'
      }
    )

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    return true
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteReservationService = async params => {
  try {
    await fetch(
      `${ReservacionesApi}/Services/DeleteReservationService?EmpresaId=${params.EmpresaId}&reservationid=${params.ServicioId}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE'
      }
    )

    return true
  } catch (error) {
    throw new Error(error)
  }
}
