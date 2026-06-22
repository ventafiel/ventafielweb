'use client'

import { FidelizacionAPI, AuthApI } from '../ApiConfi'

export const getAllCustomers = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${FidelizacionAPI}/Fidelizacion/GetClients?EmpresaId=${params.empresaid}&CountryId=${params.pais || 0}&CityId=${params.ciudad || 0}&EstadoId=${params.estado || 0}`,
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
    throw new error(error)
  }
}

export const getCustomer = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetClient?tarjetaId=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

// Ciudades se cargan por RegionId (estado), no por país.
export const getAllCities = async regionId => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetCitys?RegionId=${regionId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const getcardsdata = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetCardsClients?EmpresaId=${params}`, {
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

export const getConsumos = async params => {
  const dataparams = {
    empresaid: params.empresaid
  }

  if (params.year !== '') dataparams.year = params.year
  if (params.month !== '') dataparams.month = params.month

  try {
    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetConsumosV2`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dataparams)
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const newTarjetaFidelizacion = async params => {
  const request = {
    EmpresaId: params.empresaid,
    Nombre: params.nombre,
    Correo: params.correo,
    Cedula: params.cedula,
    Password: params.contrasena,
    confirmPassword: params.contrasena
  }

  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${AuthApI}/Fidelizacion/customer/newCustomer`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        autorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(request)
    })

    console.log('response', response)

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const editTarjetaFidelizacion = async params => {
  // params.tarjetaid = '1003445051198613'

  console.log('request', params)

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/EditTarjetaHabiente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    console.log('response', response)

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCardsConsumos = async params => {
  const dataparams = {
    empresaid: params.empresaid
  }

  console.log('dataparams', dataparams)

  try {
    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetCardsConsumos`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dataparams)
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

///DATA FILTERS CUSTOMERS

export const getAllCountries = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetCountries`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const getTipoCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/ClientType?empresaId=${params.empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const getSubTipoCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${FidelizacionAPI}/Fidelizacion/ClientSubType?empresaId=${params.empresaId}&tipoId=${params.tipoId}`,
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
    throw new error(error)
  }
}

export const getReferidos = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetReferido?empresaId=${params.empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

// export const getAllCities = async CountryID => {
//   try {
//     const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetCitys?CountryId=${CountryID}`, {
//       method: 'GET'
//     })

//     return response.json()
//   } catch (error) {
//     throw new error(error)
//   }
// }

export const getAllStates = async CountryID => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetEstados?CountryId=${CountryID}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return await response.json()
  } catch (error) {
    console.log(error)
  }
}

export const GetAllDireccionUsuario = async usuarioId => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`/Fidelizacion/customer/GetAllDireccionUsuario?usuarioId=${usuarioId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
