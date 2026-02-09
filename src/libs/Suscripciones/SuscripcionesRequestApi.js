import { Suscripciones } from '../ApiConfi'

export const ReporteSuscripciones = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Suscripciones}/suscripciones/ReporteSuscripciones?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CrearSuscripcion = async params => {
  let data = {
    empresaid: params.empresaid,
    nombre: params.nombre,
    tipopago: params.tipopago,
    precio: params.precio,
    cantidadMaxima: params.cantidadMaxima,
    descripcion: params.descripcion,
    terminoscondiciones: params.terminoscondiciones,
    status: 'ACT'
  }

  try {
    const token = localStorage.getItem('Token');

    await fetch(`${Suscripciones}/suscripciones/CrearSuscripcion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const ActualizarSuscripcion = async params => {
  let data = {
    suscripcionid: params.suscripcionid,
    empresaid: params.empresaid,
    nombre: params.nombre,
    tipopago: params.tipopago,
    precio: params.precio,
    cantidadMaxima: params.cantidadMaxima,
    descripcion: params.descripcion,
    terminoscondiciones: params.terminoscondiciones,
    status: params.status
  }

  try {
    const token = localStorage.getItem('Token');

    await fetch(`${Suscripciones}/suscripciones/ActualizarSuscripcion`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const EliminarSuscripcion = async params => {
  try {
    const token = localStorage.getItem('Token');

    await fetch(
      `${Suscripciones}/suscripciones/EliminarSuscripcion?suscripcionid=${params.suscripcionid}&empresaid=${params.empresaid}`,
      {
        method: 'DELETE',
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

export const ActivarSuscripcion = async params => {
  try {
    await fetch(
      `${Suscripciones}/suscripciones/ActivarSuscripcion?suscripcionid=${params.suscripcionid}&empresaid=${params.empresaid}`,
      {
        method: 'PUT',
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

export const InactivarSuscripcion = async params => {
  try {
    await fetch(
      `${Suscripciones}/suscripciones/InactivarSuscripcion?suscripcionid=${params.suscripcionid}&empresaid=${params.empresaid}`,
      {
        method: 'PUT',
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

//// usuarios
export const ReporteSuscripcionesUsuarioEmpresa = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${Suscripciones}/suscripciones/usuarios/ReporteSuscripcionesUsuarioEmpresa?empresaid=${params.empresaId}&suscripcionid=${params.suscripcionId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ActivarSuscripcionUsuario = async params => {
  let data = {
    usuarioid: params.usuarioid,
    empresaid: params.empresaid,
    suscripcionid: params.suscripcionid,
    suscripcionUsuarioid: params.suscripcionUsuarioid
  }

  try {
    const token = localStorage.getItem('Token');

    await fetch(`${Suscripciones}/suscripciones/usuarios/ActivarSuscripcionUsuario`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const InactivarSuscripcionUsuario = async params => {
  let data = {
    usuarioid: params.usuarioid,
    empresaid: params.empresaid,
    suscripcionid: params.suscripcionid,
    suscripcionUsuarioid: params.suscripcionUsuarioid
  }

  try {
    const token = localStorage.getItem('Token');

    await fetch(`${Suscripciones}/suscripciones/usuarios/InactivarSuscripcionUsuario`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const CancelarSuscripcionUsuario = async params => {
  let data = {
    usuarioid: params.usuarioid,
    empresaid: params.empresaid,
    suscripcionid: params.suscripcionid,
    suscripcionUsuarioid: params.suscripcionUsuarioid
  }

  try {
    const token = localStorage.getItem('Token');

    const res = await fetch(`${Suscripciones}/suscripciones/usuarios/CancelarSuscripcionUsuario`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })

    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
