'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetEmpresaInfo = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetEmpresaInfo?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }

    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetUsuariosTerminales = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosTermianl?rncEmpresa=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetUsuariosPlataforma = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosPlataforma?rncEmpresa=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTerminales = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetTerminales?rncEmpresa=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTerminalesCards = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetTerminalesCard?rncEmpresa=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetInfoKeys = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetInfoKeys?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateNewKeyCompany = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/CreateNewKeyCompany`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    const responseText = await response.text()

    if (!response.ok) {
      throw new Error(getResponseErrorMessage(responseText, 'Error al guardar las credenciales'))
    }

    return parseResponseBody(responseText)
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error))
  }
}

const parseResponseBody = responseText => {
  if (!responseText) return null

  try {
    return JSON.parse(responseText)
  } catch {
    return responseText
  }
}

const getResponseErrorMessage = (responseText, fallbackMessage) => {
  const parsedResponse = parseResponseBody(responseText)

  if (typeof parsedResponse === 'string') return parsedResponse
  if (parsedResponse?.message) return parsedResponse.message
  if (parsedResponse?.title) return parsedResponse.title

  return fallbackMessage
}

export const ActivatePaymentMethod = async (empresaId, paymentMethod) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/ActivatePaymentMethod`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ empresaId, paymentMethod })
    })

    const responseText = await response.text()

    if (!response.ok) {
      throw new Error(responseText || 'Error al actualizar el método de pago')
    }

    try {
      return responseText ? JSON.parse(responseText) : null
    } catch {
      return responseText
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateSpeedyStatus = async (empresaId, isActive) => {
  const response = await fetch(`${EmpresaApI}/Empresas/UpdateSpeedyStatus`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ empresaId, isActive })
  })

  const responseText = await response.text()

  if (!response.ok) {
    throw new Error(getResponseErrorMessage(responseText, 'Error al actualizar el servicio Speedy'))
  }

  return parseResponseBody(responseText)
}



export const GetPreguntas = async params => {
    try{
        const response = await fetch(`${EmpresaApI}/Empresas/PreguntasRespuestas?empresaId=${params}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        })

        return response.json()
    } catch (error) {
        throw new Error(error)
    }
}

export const CreatePregunta = async (params) => {
    try{
        const response = await fetch(`${EmpresaApI}/Empresas/InsertPreguntaFrecuente`, {
            method: 'POST',
            headers: {
          'Content-Type': 'application/json'
            },
            body: JSON.stringify(params)
        })

        return response.json()
    } catch (error) {
        throw new Error(error)
    }
}

export const UpdatePregunta = async (params) => {
    try{
        const response = await fetch(`${EmpresaApI}/Empresas/UpdatePreguntaFrecuente`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(params)
        })

        return response.json()
    } catch (error) {
        throw new Error(error)
    }
}

export const DeletePregunta = async (id) => {
    try{
        const response = await fetch(`${EmpresaApI}/Empresas/DeletePreguntaFrecuente?id=${id}`, {
            method: 'DELETE',
             headers: {
                'Content-Type': 'application/json'
            }
        })

        return response.json()
    } catch (error) {
        throw new Error(error)
    }
}
