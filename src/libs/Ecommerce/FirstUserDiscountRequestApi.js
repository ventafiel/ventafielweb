import { Ecommerce } from '../ApiConfi'

const baseEndpoint = `${Ecommerce}/Ecommerce/discounts/first-user`

const buildAuthHeaders = () => {
  const token = localStorage.getItem('Token')

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token.slice(1, -1)}` } : {})
  }
}

const readErrorMessage = async response => {
  try {
    const data = await response.json()

    return data?.message || data?.error || data?.title || 'No se pudo procesar la solicitud'
  } catch {
    return 'No se pudo procesar la solicitud'
  }
}

const readSuccessBody = async response => {
  if (response.status === 204) {
    return null
  }

  const text = await response.text()

  if (!text || !text.trim()) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

//TODO: NO
export const GetFirstUserDiscountConfig = async empresaId => {
  const response = await fetch(`${baseEndpoint}/config?empresaId=${empresaId}`, {
    method: 'GET',
    headers: buildAuthHeaders()
  })

  if (!response.ok) {
    if (response.status === 404) {
      return null
    }

    throw new Error(await readErrorMessage(response))
  }

  return readSuccessBody(response)
}

//TODO: NO
export const UpsertFirstUserDiscountConfig = async payload => {
  const response = await fetch(`${baseEndpoint}/config`, {
    method: 'PUT',
    headers: buildAuthHeaders(),
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }

  return readSuccessBody(response)
}

