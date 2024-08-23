'use client'

import { CardNetApi } from '../ApiConfi'

export const GetCustomer = async params => {
  try {
    const response = await fetch(`${CardNetApi}/cardnet/GetCustomer/${params.usuarioid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetClientInfo = async params => {
  try {
    const response = await fetch(`${CardNetApi}/cardnet/ClientInfo?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateCustomer = async params => {
  try {
    const data = JSON.stringify({
      firstName: params.firstName,
      lastName: params.lastName,
      email: params.email,
      phoneNumber: params.phoneNumber,
      enabled: params.enabled,
      CommerceCustomerId: params.CommerceCustomerId,
      usuarioid: params.usuarioid
    })

    console.log('Datos a enviar en Create Customer:', data)

    await fetch(`${CardNetApi}/cardnet/CreateCustomer`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        firstName: params.firstName,
        lastName: params.lastName,
        email: params.email,
        phoneNumber: params.phoneNumber,
        CommerceCustomerId: params.CommerceCustomerId,
        enabled: params.enabled,
        usuarioid: params.usuarioid
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateTarjeta = async params => {
  console.log('Estos son los parametros', params)

  try {
    await fetch(`${CardNetApi}/cardnet/PaymentProfileUpdate`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        paymentProfileId: params.paymentProfileId,
        Expiration: params.Expiration,
        Enabled: params.Enabled
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const EliminarTarjeta = async params => {
  try {
    const response = await fetch(`${CardNetApi}/cardnet/PaymentProfileDelete?customerid=${params.customerid}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        paymentProfileId: params.paymentProfileId
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ActivarTarjeta = async params => {
  try {
    await fetch(`${CardNetApi}/cardnet/PaymentProfileDelete`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        customerId: params.customerId,
        token: params.token,
        activationCode: params.activationCode
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}
