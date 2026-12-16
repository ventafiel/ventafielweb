'use client'

import { Ecommerce } from '../ApiConfi'
import type { OnboardingContent, OnboardingPromotion } from '@/types/apps/Shopping/OnboardingTypes'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

// Usa el mismo servidor de Ecommerce configurado en ApiConfi.js.
const endpoint = `${Ecommerce.replace(/\/+$/, '')}/Ecommerce/LandingPromo`

// Agrega el token de la sesion y convierte las respuestas de error en mensajes.
async function request(url: string, options: RequestInit = {}) {
  const storedToken = localStorage.getItem('Token')
  let token = storedToken || ''

  try {
    token = storedToken ? JSON.parse(storedToken) : ''
  } catch {
    // Algunas sesiones guardan el token sin comillas.
  }

  const headers = new Headers(options.headers)

  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(url, { ...options, headers, cache: 'no-store' })

  if (!response.ok) {
    const body = await response.text()
    let message = `No se pudo completar la solicitud (${response.status}).`

    try {
      const error = JSON.parse(body)

      message = typeof error === 'string' ? error : error.detail || error.message || error.title || message
    } catch {
      // No mostramos paginas HTML de error como mensajes del formulario.
    }

    throw new Error(message)
  }

  return response
}

// Lista los landings de la empresa, incluyendo inactivos y programados.
export async function getOnboardingPromotions(empresaId: number, signal?: AbortSignal): Promise<OnboardingPromotion[]> {
  const response = await request(`${endpoint}/All?empresaId=${empresaId}`, { signal })
  const data = await response.json()

  if (!Array.isArray(data)) throw new Error('No se pudo leer el listado de onboarding.')

  return data
}

// Con Id actualiza por PUT; sin Id crea por POST. PUT responde sin contenido.
export async function saveOnboardingPromotion(empresaId: number, content: OnboardingContent, id?: number) {
  const response = await request(`${endpoint}${id ? `/${id}` : ''}?empresaId=${empresaId}`, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(content)
  })

  if (response.status === 201) return (await response.json()).id as number

  return id
}

// Sube el archivo y devuelve la URL que se guardara con los textos.
export async function uploadOnboardingImage(file: File): Promise<string> {
  const body = new FormData()

  body.append('file', file)

  const response = await request(imageUploadRoutes.Upload, { method: 'POST', body })
  const result = await response.json()

  if (typeof result.url !== 'string' || !/^https?:\/\//i.test(result.url)) {
    throw new Error('La subida no devolvió una dirección válida para la imagen.')
  }

  return result.url
}
