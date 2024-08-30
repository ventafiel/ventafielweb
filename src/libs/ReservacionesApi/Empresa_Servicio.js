import { ReservacionesApi, EmpresaApI } from '../ApiConfi'

export const GetServices = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Services/GetServices?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetService = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Services/GetServicesFiltro?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetDisponibilidad = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Reservas/GetDisponibilidad?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetService = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Services/GetServicesFiltro?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetDisponibilidad = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Reservas/GetDisponibilidad?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const InsertPaymentRegistration = params => {
  try {
    fetch(`${EmpresaApI}/Empresas/InsertPaymentRegistration`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: params.description,
        methodPaymentId: params.methodPaymentId,
        amount: params.amount,
        paymentdate: params.paymentdate,
        status: params.status
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const CreateServices = async params => {
  try {
    await fetch(`${ReservacionesApi}/Services/CreateServices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.Empresaid,
        nombre: params.Nombre,
        descripcion: params.Descripcion,
        duracion: params.Duracion,
        fechaCreacion: new Date(),
        precio: params.Precio
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const CreateDisponibilidad = async (empresaId, horario, disponibilidad) => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/CreateDisponibilidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        horario: {
          empresaID: empresaId,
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
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const UpdateDisponibilidad = async (empresaId, horario, disponibilidad) => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/UpdateDisponibilidad`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        horario: {
          empresaID: empresaId,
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
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const CreateDisponibilidad = async (empresaId, horario, disponibilidad) => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/CreateDisponibilidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        horario: {
          empresaID: empresaId,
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
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const UpdateDisponibilidad = async (empresaId, horario, disponibilidad) => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/UpdateDisponibilidad`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        horario: {
          empresaID: empresaId,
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
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}
