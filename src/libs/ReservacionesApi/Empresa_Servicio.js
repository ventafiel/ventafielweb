import { ReservacionesApi } from '../ApiConfi'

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


//Post

export const GetAllDisponibilidadIntervalo = async (params) => {
  try {
    if (!params?.IntervaloMinutos || !params?.HoraInicio || !params?.HoraFin) {
      throw new Error("Faltan parámetros requeridos");
    }

    const response = await fetch(`${ReservacionesApi}/Reservas/GetAllDisponibilidadIntervalo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intervaloMinutos: params.IntervaloMinutos,
        horaInicio: params.HoraInicio,
        horaFin: params.HoraFin,
      }),
    });

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`);
    }

    const responseBody = await response.json();

    console.log("respuesta APISS :"+responseBody);

    return responseBody;
  } catch (error) {
    console.error("Error en GetAllDisponibilidadIntervalo:", error);
    throw error;
  }
};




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

export const UpdateServices = async params => {
  try {
    await fetch(`${ReservacionesApi}/Services/UpdateServices`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Id: params.Id,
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

export const DeleteService = async (params) => {
  try {
    await fetch(`${ReservacionesApi}/Services/DeleteServices?EmpresaId=${params.EmpresaId}&ServicioId=${params.ServicioId}`, {
      method: 'DELETE',
    })

    return true;

  } catch (error) {
    console.log('Error: ', error)
  }
}


export const GetUltimaMesa = async (empresaId) => {
  try {
    const response = await fetch(`${ReservacionesApi}/Reservas/GetUltimaMesa?empresaid=${empresaId}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}


export const PostCreateHorarioDisponibilidad = async (params) => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/CreateHorarioDisponibilidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        mesaId: params.mesaId,
        empresaId: params.empresaId,
        disponibilidadIntervalo: params.disponibilidadIntervalo || [new Date().toISOString()] 
      })
    });
  } catch (error) {
    console.error('Error: ', error);
    throw new Error(error);
  }
};

