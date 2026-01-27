import { LocalSee } from '@mui/icons-material';
import { ReservacionesApi } from '../ApiConfi'

export const GetReservaciones = async params => {
  try {
const token = localStorage.getItem('token');
    const response = await fetch(
      `${ReservacionesApi}/Reservas/GetReservas?empresaid=${params.empresaId}&tipoNegocio=${params.TipoNegocio}`,
      {
        method: 'GET',
        headers: {         
         Authorization: `Bearer ${token.slice(1, -1)}`
        }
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
    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/GetTipoNegocio?empresaid=${params}`, {
      method: 'GET',
       headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
       }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetReservaciones_Disponibles = async params => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/GetReservacionDisponibles?empresaid=${params}`, {
      method: 'GET',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetReservaciones_Disponible = async params => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/GetReservacionDisponible?empresaid=${params}`, {
      method: 'GET',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateReservaciones_Espacio = async params => {
  try {
    const token = localStorage.getItem('token');
    await fetch(`${ReservacionesApi}/Reservas/CreateReserva`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        title: params.title,
        empresaid: params.empresaid,
        tipoNegocio: params.tipoNegocio,
        Articulo: params.Articulo,
        description: params.description,
        startDate: params.startDate,
        endDate: params.endDate,
        allDay: params.allDay,
        EventTypeBool: params.EventType,
        executed: params.executed,
        isEnable: params.isEnable,
        reservacion_Espacio: {
          empresaID: params.empresaid,
          title: params.title,
          qty: params.QTY,
          price: params.price,
          total: params.total
        },
        UsuarioId: params.usuarioId
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateReservaciones_Disponibles = async params => {
  try {
    const token = localStorage.getItem('token');
    await fetch(`${ReservacionesApi}/Reservas/CreateReservaDisponible`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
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
    const token = localStorage.getItem('token');
    await fetch(
      `${ReservacionesApi}/Reservas/InsertTipoNegocio?empresaid=${params.empresaid}&TipoNegocio=${params.negocio}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
            Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateReservacion_Personal = async params => {
  try {
    const token = localStorage.getItem('token');
    await fetch(`${ReservacionesApi}/Reservas/CreateReserva`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', 
          Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        id: params.id,
        title: params.title,
        empresaid: params.empresaid,
        tipoNegocio: params.tipoNegocio,
        Articulo: params.Articulo,
        description: params.description,
        startDate: params.startDate,
        endDate: params.endDate,
        allDay: params.allDay,
        EventTypeBool: params.EventType,
        executed: params.executed,
        isEnable: params.isEnable,
        reservacion_Personal: {
          empresaID: params.empresaid,
          title: params.title,
          descripcion: params.description,
          operador: {
            id: params.Articulo
          }
        },
        UsuarioId: params.usuarioId
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateReservacion_Personal = async params => {
  try {
    const token = localStorage.getItem('token');
    // Primero hacer el fetch y guardar la respuesta
    const response = await fetch(`${ReservacionesApi}/Reservas/UpdateReservas`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        title: params.title,
        StartDate: params.startDate,
        EndDate: params.endDate,
        AllDay: params.allDay,
        Description: params.description,
        eventType: params.EventType,
        Id: params.reservacionId,
        Empresaid: params.empresaId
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
    const token = localStorage.getItem('token');
    const response = await fetch(
      `${ReservacionesApi}/Reservas/DeleteReservas?empresaid=${empresaid}&reservationid=${reservationid}&usuarioid=${usuarioid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
            Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('token');
    await fetch(`${ReservacionesApi}/Reservas/UpdateReservacionDisponible`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        Id: params.Id,
        empresaId: params.empresaid,
        nombre: params.Nombre,
        cantidad: params.Cantidad,
        precio: params.Price,
        descripcion: params.Descripcion,
        enable: true,
        cantidad_Persona: params.CantidadPersona,
        imgUrl: params.imgUrl || null,
        localizacion: params.Localidad,
        usuarioid: params.usuarioid
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateReservacionDisponibleStatus = async params => {
  try {
    const tokem = localStorage.getItem('token');
    await fetch(
      `${ReservacionesApi}/Reservas/UpdateReservacionDisponibleStatus?empresaId=${params.empresaid}&status=${params.status}&Reservacion=${params.Reservacion}&usuarioid=${params.usuarioid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
            Authorization: `Bearer ${tokem.slice(1, -1)}`
        }
      }
    )

    return true
  } catch (error) {
    throw new Error(error)
  }
}

export const ValidReservacion = async params => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/ValidReservacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        Articulo: params.Articulo,
        startDate: params.startDate,
        endDate: params.endDate
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

//reserva

export const GetUltimaMesa = async empresaId => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/GetUltimaMesa?empresaid=${empresaId}`, {
      method: 'GET',
      header: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const PostCreateHorarioDisponibilidad = async params => {
  try {
    const requestBody = {
      mesaId: params.mesaId,
      empresaId: params.empresaId,
      disponibilidadIntervalo: params.disponibilidadIntervalo || [new Date().toISOString()],
      status: params.status || 'D'
    }

    console.log('PostCreateHorarioDisponibilidad - Enviando datos:', requestBody)

    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/CreateHorarioDisponibilidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(requestBody)
    })

    if (!response.ok) {
      const errorText = await response.text()

      console.error('Error en PostCreateHorarioDisponibilidad:', response.status, errorText)
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }

    console.log('PostCreateHorarioDisponibilidad - Respuesta exitosa')

    return response
  } catch (error) {
    console.error('Error en PostCreateHorarioDisponibilidad: ', error)
    throw new Error(error)
  }
}

//ver la reservas disponible

export const GetDisponibilidad = async params => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/GetDisponibilidad?empresaid=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetMesaDisponible = async (empresaId, mesaId) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(
      `${ReservacionesApi}/Reservas/GetMesaDisponible?MesaId=${mesaId}&empresaid=${empresaId}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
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

    const token = localStorage.getItem('token');  
    const url = `${ReservacionesApi}/Reservas/UpdateDisponibilidadDeHorario?Id=${params.Id}&horaStatus=${params.horaStatus}`

    await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaId: params.empresaId,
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
    const token = localStorage.getItem('token');
    const response = await fetch(
      `${ReservacionesApi}/Reservas/DeleteReseatearHora?empresaid=${params.empresaid}&mesasId=${params.mesasId}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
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

    const token = localStorage.getItem('token');
    const response = await fetch(`${ReservacionesApi}/Reservas/GetAllDisponibilidadIntervalo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
