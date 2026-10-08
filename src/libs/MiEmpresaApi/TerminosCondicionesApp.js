'use client'

import { EmpresaApI } from '../ApiConfi'

const parseResponseBody = async response => {
  const responseText = await response.text()

  if (!responseText) return null

  try {
    return JSON.parse(responseText)
  } catch {
    return responseText
  }
}

const getResponseErrorMessage = (responseBody, fallbackMessage) => {
  if (typeof responseBody === 'string') return responseBody
  if (responseBody?.message) return responseBody.message
  if (responseBody?.title) return responseBody.title

  return fallbackMessage
}

const isTermsNotFoundResponse = responseBody => {
  // Para una empresa sin terminos, el GET no debe bloquear el formulario: permite insertar.
  const message =
    typeof responseBody === 'string'
      ? responseBody
      : responseBody?.message ?? responseBody?.title ?? responseBody?.detail ?? ''

  return String(message).toLowerCase().includes('no se encontraron')
}

const requestTerminosCondicionesApp = async (url, options, fallbackErrorMessage) => {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    },
    ...options
  })

  const responseBody = await parseResponseBody(response)

  if (!response.ok) {
    throw new Error(getResponseErrorMessage(responseBody, fallbackErrorMessage))
  }

  return responseBody
}

export const GetTerminosCondicionesApp = async empresaId => {
  try {
    const responseBody = await requestTerminosCondicionesApp(
      `${EmpresaApI}/Empresas/GetTerminosCondicionesApp?empresaId=${empresaId}`,
      { method: 'GET' },
      'Error al cargar los terminos y condiciones'
    )

    return isTermsNotFoundResponse(responseBody) ? null : responseBody
  } catch (error) {
    if (isTermsNotFoundResponse(error?.message)) return null

    throw error
  }
}

export const InsertTerminosCondicionesApp = async params => {
  return requestTerminosCondicionesApp(
    `${EmpresaApI}/Empresas/InsertTerminosCondicionesApp`,
    {
      method: 'POST',
      body: JSON.stringify(params)
    },
    'Error al guardar los terminos y condiciones'
  )
}

export const UpdateTerminosCondicionesApp = async params => {
  return requestTerminosCondicionesApp(
    `${EmpresaApI}/Empresas/UpdateTerminosCondicionesApp`,
    {
      method: 'PUT',
      body: JSON.stringify(params)
    },
    'Error al actualizar los terminos y condiciones'
  )
}
