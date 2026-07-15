'use client'
import { AuthApI } from '../ApiConfi'

const loginUser = async params => {
  const response = await fetch(`${AuthApI}/Ncfmovil/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json', // Specify JSON content type,
      
    },
    body: JSON.stringify({
      user: params.user,
      password: params.password,
      tipo: params.tipo
    })
  })

  const responseData = await response.json()

  return {
    statuscode: response.status,
    responseMessage: responseData
  }
}

export const AuthLogin = async params => {
  try {
    // sigue con el login
    return loginUser(params)
  } catch (error) {
    throw new Error(`Error en la autenticación: ${error.message}`)
  }
}

export const AuthInfo = async token => {
  try {
    const response = await fetch(`${AuthApI}/Ncfmovil/auth/getInfoWeb`, {
      method: 'GET',
      headers: {
        Authorization: 'Bearer ' + token
      }
    })

    return response.json()
  } catch (error) {}
}

export const ChangePassword = async (token, clave) => {
  try {
    const response = await fetch(`${AuthApI}/Ncfmovil/auth/ChangePassword`, {
      method: 'PUT', // Removed the extra space
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: token,
        clave: clave
      }) // Convert the body to JSON string
    })

    if (!response.ok) {
      throw new Error('Network response was not ok')
    }

    return await response.json()
  } catch (error) {
    console.error('Error changing password:', error)
    throw error
  }
}

export const ChangePasswordapp = async (token, clave, empresaid) => {
  try {
    const response = await fetch(`${AuthApI}/Ncfmovil/auth/ChangePasswordapp`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: token,
        clave: clave,
        empresaid: empresaid
      })
    })

    if (!response.ok) {
      throw new Error('Network response was not ok')
    }

    return await response.json()
  } catch (error) {
    console.error('Error changing password for app:', error)
    throw error
  }
}


export const ChangePasswordUserPlataforma = async (params, empresaid = null) => {
  try {
    const response = await fetch(`${AuthApI}/Fidelizacion/user/ChangePasswordUserPlataforma`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'info@ventafiel.com',
        to: params.correo,
        templateid: 'd-f81ca9e8b0f347e491dc4b7c55ae9b9a',
        empresaid: empresaid
      })
    })

    if (!response.ok) {
      throw new Error('Network response was not ok')
    }

    return await response.json()
  } catch (error) {
    console.error('Error changing password:', error)
    throw error
  }
}

export const ChangeUserInfo = async params => {
  try {
    const response = await fetch(`${AuthApI}/Ncfmovil/auth/ChangeUserInfo`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw await response.json()
    }

    return await response.json()
  } catch (error) {
    console.error('Error changing password:', error)
    throw error
  }
}

export const ChangePasswordDirect = async params => {

  const token = localStorage.getItem('Token')

  try {
    const response = await fetch(`${AuthApI}/Ncfmovil/auth/ChangePasswordUser`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token.slice(1, -1) 
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw await response.json()
    }

    return await response.json()
  } catch (error) {
    console.error('Error changing password:', error)
    throw error
  }
}

export const GetMultipleUsers = async (email, password) => {
  try {
    const token = localStorage.getItem('Token')

    const valid = await fetch(`${AuthApI}/Ncfmovil/auth/CounterPerfils`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token.slice(1, -1)
      },
      body: JSON.stringify({ email, password })
    })

    const responseBody = await valid.json()

    return responseBody
  } catch (error) {
    console.error('Error validating email:', error)
    throw error
  }
}
