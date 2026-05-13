import { ReservacionesApi } from '../ApiConfi'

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
