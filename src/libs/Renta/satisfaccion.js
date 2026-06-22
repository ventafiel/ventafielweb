import { RentaApi } from '../ApiConfi'

const getAuthHeaders = () => {
  const token = localStorage.getItem('Token')

  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token.slice(1, -1)}` } : {})
  }
}

const readJsonResponse = async response => {
  const text = await response.text()

  if (!text) return []

  try {
    return JSON.parse(text)
  } catch (error) {
    return []
  }
}

export const GetAllRentaActivoSastifacionByActivoId = async activoId => {
  if (!activoId) return []

  // Endpoint usado por la app para consultar comentarios y calificaciones de un activo de renta.
  const response = await fetch(`${RentaApi}/ActivoRenta/GetAllRentaActivoSastifacionByActivoId?activoId=${activoId}`, {
    method: 'GET',
    headers: getAuthHeaders()
  })

  if (!response.ok) {
    const text = await response.text().catch(() => '')

    throw new Error(`Error HTTP: ${response.status} - ${response.statusText}${text ? `: ${text}` : ''}`)
  }

  return readJsonResponse(response)
}
