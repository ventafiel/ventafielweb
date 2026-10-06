import { ReservacionesApi } from '../ApiConfi'

export const GetOperadores = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId ?? params.EmpresaId ?? params.empresaid : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const rawServiceId = isObjectParams ? (params.serviceId ?? params.ServiceId ?? params.servicioId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const hasServiceFilter = rawServiceId !== undefined && rawServiceId !== null && String(rawServiceId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''
    const serviceQuery = hasServiceFilter ? `&serviceId=${Number(rawServiceId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Reservas/GetOperadores?empresaId=${empresaId}${sucursalQuery}${serviceQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetOperadoresFiltro = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId ?? params.EmpresaId ?? params.empresaid : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const rawServiceId = isObjectParams ? (params.serviceId ?? params.ServiceId ?? params.servicioId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const hasServiceFilter = rawServiceId !== undefined && rawServiceId !== null && String(rawServiceId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''
    const serviceQuery = hasServiceFilter ? `&serviceId=${Number(rawServiceId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Reservas/GetOperadoresFiltro?empresaId=${empresaId}${sucursalQuery}${serviceQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetOperador = async params => {
  try {
    const response = await fetch(
      `${ReservacionesApi}/Reservas/GetOperador?empresaId=${params.empresaId ?? params.EmpresaId ?? params.empresaid}&id=${params.id}${
        params.sucursalId || params.SucursalId ? `&sucursalId=${params.sucursalId ?? params.SucursalId}` : ''
      }`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const CreateOperador = async (params, horario, disponibilidad) => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/CreateOperador`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: params.Nombre,
        cedula: params.Cedula,
        correo: params.Correo,
        telefono: params.Telefono,
        titulo: params.Titulo,
        EmpresaId: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        empresaId: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
        services: params.Servicio,
        isEnable: params.isEnable,
        fechaCreacion: new Date(),
        image_Url: params.Image_Url,
        horario: {
          empresaID: params.EmpresaId ?? params.empresaid ?? params.empresaId,
          SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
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
          empresaID: params.EmpresaId ?? params.empresaid ?? params.empresaId,
          SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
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
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const DeleteOperador = async params => {
  try {
    const sucursalQuery = params.SucursalId || params.sucursalId ? `&sucursalId=${params.SucursalId ?? params.sucursalId}` : ''

    await fetch(
      `${ReservacionesApi}/Reservas/DeleteOperador?OperadorId=${params.OperadorId}&EmpresaId=${params.EmpresaId}${sucursalQuery}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateOperador = async (params, horario, disponibilidad) => {
  try {
    await fetch(`${ReservacionesApi}/Reservas/UpdateOperador`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.Id,
        nombre: params.Nombre,
        cedula: params.Cedula,
        correo: params.Correo,
        telefono: params.Telefono,
        titulo: params.Titulo,
        EmpresaId: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        empresaId: params.EmpresaId ?? params.empresaid ?? params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
        services: params.Servicio,
        isEnable: params.isEnable,
        fechaCreacion: new Date(),
        Image_Url: params.Image_Url,
        usuarioid: params.usuarioid,
        horario: {
          operadorID: params.Id,
          empresaID: params.EmpresaId ?? params.empresaid ?? params.empresaId,
          SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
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
          operadorID: params.Id,
          empresaID: params.EmpresaId ?? params.empresaid ?? params.empresaId,
          SucursalId: params.SucursalId ?? params.sucursalId ?? undefined,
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
    // console.log('Error: ', error)
    throw new Error(error)
  }
}
