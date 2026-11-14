/* eslint-disable */
'use client'

import { SoporteApI, MagyNetApi } from '../ApiConfi'

export async function getToken() {
  const userRequest = {
    username: 'fquezada',
    password: 'dev987654321',
    remember_me: false
  }
  let token = ''

  try {

    const response = await fetch(`${MagyNetApi}/Auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userRequest)
    })

    const data = await response.json()
    token = data.token
  } catch (error) {
    console.error('Error:', error)
  }

  return token
}

export const GetContacts = async params => {

  const token = await getToken()

  try {
    const response = await fetch(
      `${MagyNetApi}/contacts/GetContactByCustomerCode?customerCode=${params.ClienteCode}&companyCode=${params.companycode}&currentUserId=${params.clienteId}&CompanySelected=${params.companycode}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRequest = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SoporteApI}/Soporte/getsupportrequest?clientcode=${params}&isVentafiel=1`, {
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

export const getsolicitudescliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const { clienteId, empresaId } = params
    const response = await fetch(
      `${SoporteApI}/Soporte/solicitudescliente?clienteId=${clienteId}&empresaId=${empresaId}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRequestCard = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SoporteApI}/Soporte/getsupportrequestcards?clientcode=${params}`, {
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

export const addsolicitudcliente = async solicitud => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SoporteApI}/Soporte/addsolicitudcliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(solicitud)
    })
    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const editsolicitudcliente = async (solicitudID, solicitud) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SoporteApI}/Soporte/editsolicitudescliente?id=${solicitudID}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(solicitud)
    })
    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const cancelsolicitudcliente = async id => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${SoporteApI}/Soporte/cancelsolicitudcliente?id=${id}`, {
      method: 'PUT',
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
