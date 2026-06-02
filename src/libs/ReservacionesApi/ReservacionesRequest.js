import { ReservacionesApi } from '../ApiConfi'

/**
 * Normaliza diversas entradas de fecha a formato ISO local `yyyy-MM-ddTHH:mm:ss`.
 * - Acepta `Date`, timestamp numérico o string (con o sin segundos).
 * - Devuelve `null` cuando no es convertible.
 * @param {*} value Fecha en distintos formatos
 * @returns {string|null} Fecha en ISO local o null
 */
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

export const GetReservaciones = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId : params

    const rawTipoNegocio = Number(
      isObjectParams ? (params.TipoNegocio ?? params.tipoNegocio ?? 0) : 0
    )

    const tipoNegocio = Number.isFinite(rawTipoNegocio) ? rawTipoNegocio : 0
    const rawSucursalId = Number(isObjectParams ? (params.sucursalId ?? params.SucursalId) : 0)
    const hasSucursalFilter = Number.isFinite(rawSucursalId) && rawSucursalId > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${rawSucursalId}` : ''

    const response = await fetch(
      `${ReservacionesApi}/Reservas/GetReservas?empresaid=${empresaId}&tipoNegocio=${tipoNegocio}${sucursalQuery}`,
      {
        method: 'GET'
      }
    )

    const text = await response.text()

    return text ? JSON.parse(text) : null
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTipoNegocio = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Reservas/GetTipoNegocio?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetReservaciones_Disponibles = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Reservas/GetReservacionDisponibles?empresaid=${empresaId}${sucursalQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetReservaciones_Disponible = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Reservas/GetReservacionDisponible?empresaid=${empresaId}${sucursalQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateReservaciones_Espacio = async params => {
  try {
    /**
     * Crea una reservación tipo 'Espacio' en backend.
     * - Envía el bloque `reservacion_Espacio` requerido por el contrato.
     * - `params` debe incluir SucursalId, ZonaId, Articulo y usuarioid.
     * @param {object} params Parámetros de reservación
     */
    const response = await fetch(`${ReservacionesApi}/Reservas/CreateReserva`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: params.title,
        empresaid: params.empresaid,
        tipoNegocio: params.tipoNegocio,
        TipoNegocio: params.TipoNegocio ?? params.tipoNegocio,
        Articulo: params.Articulo,
        OperarioId: params.OperarioId ?? null,
        description: params.description,
        startDate: params.startDate,
        endDate: params.endDate,
        SucursalId: params.SucursalId ?? params.sucursalId,
        ZonaId: params.ZonaId ?? params.EventType,
        allDay: params.allDay,
        EventTypeBool: params.EventType,
        executed: params.executed,
        isEnable: params.isEnable,
        reservacion_Espacio: {
          empresaID: params.empresaid,
          SucursalId: params.SucursalId ?? params.sucursalId,
          title: params.title,
          qty: params.QTY,
          price: params.price,
          total: params.total
        },
        usuarioid: params.usuarioId ?? params.usuarioid,
        UsuarioId: params.usuarioId
      })
    })

    if (!response.ok) {
      const errorText = await response.text()

      throw new Error(errorText || `Error HTTP: ${response.status}`)
    }

    return response.json().catch(() => true)
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateReservaciones_Disponibles = async params => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/CreateReservaDisponible`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        SucursalId: params.SucursalId ?? params.sucursalId,
        empresaId: params.empresaid,
        nombre: params.Nombre,
        cantidad: params.Cantidad,
        precio: params.Price,
        descripcion: params.Descripcion,
        enable: true,
        cantidad_Persona: params.CantidadPersona,
        imgUrl: params.imgUrl || null,
        localizacion: params.Localidad
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertTipoNegocio = async params => {
  try {
    await fetch(
      `${ReservacionesApi}/Reservas/InsertTipoNegocio?empresaid=${params.empresaid}&TipoNegocio=${params.negocio}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateReservacion_Personal = async params => {
  try {
    /**
     * Crea una reservación tipo 'Personal' en backend.
     * - Envía el bloque `reservacion_Personal` con `operador` cuando aplica.
     * - Para servicios sin operador `operador` se envía `null`.
     * @param {object} params Parámetros de reservación
     */
    const response = await fetch(`${ReservacionesApi}/Reservas/CreateReserva`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        title: params.title,
        empresaid: params.empresaid,
        tipoNegocio: params.tipoNegocio,
        TipoNegocio: params.TipoNegocio ?? params.tipoNegocio,
        Articulo: params.Articulo,
        OperarioId: params.OperarioId ?? null,
        description: params.description,
        startDate: params.startDate,
        endDate: params.endDate,
        SucursalId: params.SucursalId ?? params.sucursalId,
        ZonaId: params.ZonaId ?? params.EventType,
        allDay: params.allDay,
        EventTypeBool: params.EventType,
        executed: params.executed,
        isEnable: params.isEnable,
        reservacion_Personal: {
          empresaID: params.empresaid,
          title: params.title,
          descripcion: params.description,
          operador: params.OperarioId ? { id: params.OperarioId } : null
        },
        usuarioid: params.usuarioId ?? params.usuarioid,
        UsuarioId: params.usuarioId
      })
    })

    if (!response.ok) {
      const errorText = await response.text()

      throw new Error(errorText || `Error HTTP: ${response.status}`)
    }

    return response.json().catch(() => true)
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateReservacion_Personal = async params => {
  try {
    // Primero hacer el fetch y guardar la respuesta
    /**
     * Actualiza una reservación personal existente.
     * - Incluye `reservacion_Personal` cuando se provee `params.reservacion_Personal`.
     * - `params.Id` o `params.reservacionId` indica la reservación a actualizar.
     * @param {object} params Parámetros de actualización
     */
    const response = await fetch(`${ReservacionesApi}/Reservas/UpdateReservas`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: params.title,
        StartDate: params.startDate,
        EndDate: params.endDate,
        SucursalId: params.SucursalId ?? params.sucursalId,
        ZonaId: params.ZonaId ?? params.EventType,
        Articulo: params.Articulo,
        AllDay: params.allDay,
        Description: params.description,
        eventType: params.EventType,
        Id: params.reservacionId,
        Empresaid: params.empresaId,
        usuarioid: params.usuarioId ?? params.usuarioid,
        tipoNegocio: params.tipoNegocio ?? 0,
        TipoNegocio: params.TipoNegocio ?? params.tipoNegocio ?? 0,
        OperarioId: params.OperarioId ?? null,
        reservacion_Personal: params.reservacion_Personal ?? undefined
      })
    })

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`)
    }

    const data = await response.json()

    return { success: true, data }
  } catch (error) {
    throw new Error(`No se pudo actualizar la reservación: ${error.message}`)
  }
}

export const DeleteReservasRequest = async (empresaid, reservationid, usuarioid) => {
  try {
    const response = await fetch(
      `${ReservacionesApi}/Reservas/DeleteReservas?empresaid=${empresaid}&reservationid=${reservationid}&usuarioid=${usuarioid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    return true
  } catch (error) {
    return false
  }
}

/*
export const DeleteReservas = async params => {
  const url = `${ReservacionesApi}/Reservas/DeleteReservas?empresaid=${params.empresaid}&reservationid=${params.reservationid}`

  console.log('DELETE URL:', url)
  console.log('Parámetros:', params)

  try {
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        // Agregar aquí cualquier header de autenticación que necesites
        // 'Authorization': `Bearer ${token}`,
      }
    })

    console.log('Response status:', response.status)
    console.log('Response headers:', response.headers)

    if (!response.ok) {
      // Leer el contenido de la respuesta para ver qué error devuelve
      const errorText = await response.text()
      console.error('Error response:', errorText)
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    // Verificar si la respuesta tiene contenido
    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      const result = await response.json()
      console.log('Response JSON:', result)
      return true
    } else {
      // Si no es JSON, puede que sea exitoso pero sin contenido
      console.log('Respuesta exitosa sin JSON')
      return true
    }
  } catch (error) {
    console.error('Error en DeleteReservas:', error)
    return false
  }
}*/

export const UpdateReservacionDisponible = async params => {
  try {
    const resolvedImg2 = params.ImgUrl ?? params.Img_url ?? params.IMG_url ?? params.imgUrl ?? null

    const body = {
      Id: params.Id,
      empresaId: params.empresaid,
      SucursalId: params.SucursalId ?? params.sucursalId,
      nombre: params.Nombre,
      cantidad: params.Cantidad,
      precio: params.Price,
      descripcion: params.Descripcion,
      enable: params.enable,
      cantidad_Persona: params.CantidadPersona,
      IMG_url: resolvedImg2,
      Img_url: resolvedImg2,
      ImgUrl: resolvedImg2,
      imgUrl: resolvedImg2,
      localizacion: params.Localidad,
      usuarioid: params.usuarioid
    }

    try {
      // console.debug('UpdateReservacionDisponible body:', body)
    } catch (e) {
      // ignore logging errors
    }

    const response = await fetch(`${ReservacionesApi}/Reservas/UpdateReservacionDisponible`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    return true
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateReservacionDisponibleStatus = async params => {
  try {
    const empresaId = params.empresaId ?? params.empresaid

    const response = await fetch(
      `${ReservacionesApi}/Reservas/UpdateReservacionDisponibleStatus?empresaId=${empresaId}&status=${params.status}&Reservacion=${params.Reservacion}&usuarioid=${params.usuarioid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    // El backend retorna bool en el body. Si retorna false, no se aplico el cambio.
    const rawResult = await response.text()
    const normalizedResult = rawResult.trim().toLowerCase()
    const isSuccess = normalizedResult === 'true' || normalizedResult === '1'

    if (!isSuccess) {
      throw new Error('El backend no pudo actualizar el estado de la mesa')
    }

    return true
  } catch (error) {
    throw new Error(error)
  }
}

export const ValidReservacion = async params => {
  try {
    const rawId =
      params.Id ?? params.id ?? params.reservationid ?? params.reservationId ?? params.reservacionId ?? 0

    const parsedId = Number(rawId)
    const Id = Number.isFinite(parsedId) ? parsedId : 0

    const Empresaid = params.Empresaid ?? params.empresaid
    const Articulo = params.Articulo
    const StartDate = params.StartDate ?? params.startDate
    const EndDate = params.EndDate ?? params.endDate
    const rawEventTypeBool = params.EventTypeBool ?? params.eventTypeBool
    const parsedEventTypeBool = Number(rawEventTypeBool)
    const EventTypeBool = Number.isFinite(parsedEventTypeBool) ? parsedEventTypeBool : undefined

    const rawZonaId = params.ZonaId ?? params.zonaId
    const parsedZonaId = Number(rawZonaId)
    const ZonaId = Number.isFinite(parsedZonaId) ? parsedZonaId : undefined

    const rawSucursalId = params.SucursalId ?? params.sucursalId ?? Empresaid
    const parsedSucursalId = Number(rawSucursalId)
    const SucursalId = Number.isFinite(parsedSucursalId) ? parsedSucursalId : undefined

    const usuarioid = params.usuarioid ?? params.usuarioId

    const eventType = params.eventType ?? params.EventType

    if (Empresaid == null || ZonaId == null || Articulo == null || StartDate == null || EndDate == null || usuarioid == null) {
      throw new Error('ValidReservacion requiere Empresaid, ZonaId, Articulo, StartDate, EndDate y usuarioid')
    }

    const response = await fetch(`${ReservacionesApi}/Reservas/ValidReservacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Id,
        Empresaid,
        Articulo,
        StartDate,
        EndDate,
        EventTypeBool,
        eventType,
        ZonaId,
        SucursalId,
        usuarioid,
        tipoNegocio: params.tipoNegocio ?? 0,
        TipoNegocio: params.TipoNegocio ?? params.tipoNegocio ?? 0,
        OperarioId: params.OperarioId ?? null
      })
    })

    if (!response.ok) {
      const errorText = await response.text()

      throw new Error(errorText || `Error HTTP: ${response.status}`)
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

//reserva

export const GetUltimaMesa = async empresaId => {
  try {
    const response = await fetch(`${ReservacionesApi}/Reservas/GetUltimaMesa?empresaid=${empresaId}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const PostCreateHorarioDisponibilidad = async params => {
  try {
    const sucursalId = params.sucursalId ?? params.SucursalId

    const requestBody = {
      mesaId: params.mesaId,
      empresaId: params.empresaId,
      SucursalId: typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined,
      disponibilidadIntervalo: params.disponibilidadIntervalo || [new Date().toISOString()],
      status: params.status || 'D'
    }

    // console.log('PostCreateHorarioDisponibilidad - Enviando datos:', requestBody)

    const response = await fetch(`${ReservacionesApi}/Reservas/CreateHorarioDisponibilidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorText = await response.text()

      console.error('Error en PostCreateHorarioDisponibilidad:', response.status, errorText)
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    // console.log('PostCreateHorarioDisponibilidad - Respuesta exitosa')

    return response
  } catch (error) {
    console.error('Error en PostCreateHorarioDisponibilidad: ', error)
    throw new Error(error)
  }
}

//ver la reservas disponible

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

export const GetMesaDisponible = async (empresaOrParams, mesaId, sucursalId) => {
  try {
    const isObjectParams = typeof empresaOrParams === 'object' && empresaOrParams !== null
    const empresaId = isObjectParams ? (empresaOrParams.empresaId ?? empresaOrParams.empresaid ?? empresaOrParams.EmpresaId) : empresaOrParams
    const rawSucursalId = isObjectParams ? (empresaOrParams.sucursalId ?? empresaOrParams.SucursalId) : sucursalId
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(
      `${ReservacionesApi}/Reservas/GetMesaDisponible?MesaId=${mesaId}&empresaid=${empresaId}${sucursalQuery}`,
      {
        method: 'GET'
      }
    )

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error al obtener la mesa disponible:', error)
    throw error
  }
}

export const UpdateDisponibilidadDeHorario = async params => {
  try {
    if (!['D', 'ND'].includes(params.horaStatus)) {
      throw new Error("horaStatus debe ser 'D' o 'ND'")
    }

    const sucursalId = params.sucursalId ?? params.SucursalId
    const hasSucursalFilter = sucursalId !== undefined && sucursalId !== null && String(sucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(sucursalId)}` : ''

    const url = `${ReservacionesApi}/Reservas/UpdateDisponibilidadDeHorario?Id=${params.Id}&horaStatus=${params.horaStatus}${sucursalQuery}`

    await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaId: params.empresaId,
        sucursalId: typeof sucursalId === 'number' && Number.isFinite(sucursalId) && sucursalId > 0 ? sucursalId : undefined,
        disponibilidadIntervalo: params.disponibilidadIntervalo || [new Date().toISOString()]
      })
    })
  } catch (error) {
    console.error('Error: ', error)
    throw new Error(error)
  }
}

export const DeleteReseatearHora = async params => {
  try {
    const sucursalId = params.sucursalId ?? params.SucursalId
    const hasSucursalFilter = sucursalId !== undefined && sucursalId !== null && String(sucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(sucursalId)}` : ''

    const response = await fetch(
      `${ReservacionesApi}/Reservas/DeleteReseatearHora?empresaid=${params.empresaid}&mesasId=${params.mesasId}&usuarioid=${params.usuarioid}${sucursalQuery}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    return true
  } catch (error) {
    return false
  }
}

export const GetAllDisponibilidadIntervalo = async params => {
  try {
    if (!params?.IntervaloMinutos || !params?.HoraInicio || !params?.HoraFin) {
      throw new Error('Faltan parámetros requeridos')
    }

    const response = await fetch(`${ReservacionesApi}/Reservas/GetAllDisponibilidadIntervalo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        intervaloMinutos: params.IntervaloMinutos,
        horaInicio: params.HoraInicio,
        horaFin: params.HoraFin
      })
    })

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    const responseBody = await response.json()

    return responseBody
  } catch (error) {
    console.error('Error en GetAllDisponibilidadIntervalo:', error)
    throw error
  }
}

export const GetAllHorarioDisponibleMesa = async (empresaOrParams, mesaId, sucursalId) => {
  try {
    const isObjectParams = typeof empresaOrParams === 'object' && empresaOrParams !== null
    const empresaId = isObjectParams ? (empresaOrParams.empresaId ?? empresaOrParams.empresaid ?? empresaOrParams.EmpresaId) : empresaOrParams
    const rawSucursalId = isObjectParams ? (empresaOrParams.sucursalId ?? empresaOrParams.SucursalId) : sucursalId
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(
      `${ReservacionesApi}/Reservas/GetAllHorarioDisponibleMesa?empresaId=${empresaId}&mesaId=${mesaId}${sucursalQuery}`,
      {
        method: 'GET'
      }
    )

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error en GetAllHorarioDisponibleMesa:', error)
    throw error
  }
}
