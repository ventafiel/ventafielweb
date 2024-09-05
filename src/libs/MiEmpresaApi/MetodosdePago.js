'use client'

import { CardNetApi } from '../ApiConfi'

export const ClientInfo = async params => {
  try {
    const response = await fetch(`${CardNetApi}/cardnet/ClientInfo?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCustomer = async params => {
  try {
    console.log('Params', params)

    const response = await fetch(`${CardNetApi}/cardnet/GetCustomer/${params.cardnetClienteID.toString()}`, {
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
    const url = `${CardNetApi}/cardnet/PaymentProfileDelete/${params.customerId}`

    const response = await fetch(url, {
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
    const url = `${CardNetApi}/cardnet/ActivePayment/${params.customerId}`

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: params.token,
        activationCode: params.activationCode
      })
    })

    const responseData = await response.json()

    if (response.ok) {
      if (responseData.errors && responseData.errors.length > 0) {
        const errorMessage = responseData.errors[0].message || 'Error desconocido'

        // console.error(`Error en la activación: ${errorMessage}`)

        return { success: false, message: `Error al activar la tarjeta: ${errorMessage}` }
      } else {
        return { success: true, message: 'Tarjeta activada exitosamente' }
      }
    } else {
      const errorMessage =
        responseData.errors && responseData.errors.length > 0
          ? responseData.errors[0].message || 'Error desconocido'
          : 'Error desconocido'

      // console.error(`Error ${response.status}: ${errorMessage}`)

      return { success: false, message: `Error al activar la tarjeta: ${errorMessage}` }
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const ProceedPurchaseToken = async params => {
  try {
    const url = `${CardNetApi}/cardnet/ProceedPurchaseToken`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(
         params
      )
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}
