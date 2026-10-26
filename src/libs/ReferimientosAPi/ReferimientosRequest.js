'use client'

import { ReferimientosApi } from '../ApiConfi'

export const GetReferimientos = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetReferimientos?empresaid=${params}`, {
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

export const InsertReferimiento = async params => {

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/InsertReferimiento?Empresaid=${params.Empresa}&Usuarioid=${params.Usuario}`, {
      method: 'POST',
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

export const InsertReferido = async params => {



  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/InsertReferido`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    const data = await response.json()

    return {
      ok: response.ok,
      status: response.status,
      data
    }

  } catch (error) {
    throw new Error(error.message || 'Error de red')
  }
}


export const GetReferidos = async params => {
  try {
    const token = localStorage.getItem('Token');


    const response = await fetch(`${ReferimientosApi}/Referimientos/GetReferimientos?empresaid=${params}`, {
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

export const GetCodeReferimiento = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetLink?usuarioId=${params}`, {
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

export const GetUserBycode = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetUserByCode?codigo=${params}`, {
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


export const GetReferimientosCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetReferimientosCards?empresaid=${params}`, {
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

export const InsertConfiguracion = async params => {
  let data = {
    empresaid: params.empresaid /* params.empresaid */,
    porcentaje_referidor: params.porcentaje_referidor,
    porcentaje_referido: params.porcentaje_referido,
    aplicacion_para_referidor: params.aplicacion_para_referidor,
    aplicacion_para_referido: params.aplicacion_para_referido,
    limit: params.limit
  }

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/InsertConfiguracion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })

    // const text = await response.text()

    try {
      return response.status
    } catch {
      return
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const GetConfiguracion = async params => {
  try {
    const token = localStorage.getItem('Token');
    const newToken = token.slice(1, -1);

    console.log('Token original:', token);
    console.log('Token sin comillas:', newToken);

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetConfiguracion?empresaid=${params}`, {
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

// //////////// Cards ///////////// //

export const GetUsuariosReferidos = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetUsuariosReferidos?usuarioId=${params}`, {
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

export const GetIndiceConversionReferido = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetIndiceConversionReferido?usuarioId=${params}`, {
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

export const GetConversionesPendientes = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetConversionesPendientes?usuarioId=${params}`, {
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

export const GetPromedioReferidosDiarios = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetPromedioReferidosDiarios?usuarioId=${params}`, {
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

export const GetClientesPotenciales = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReferimientosApi}/Referimientos/GetClientesPotenciales?usuarioId=${params}`, {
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
