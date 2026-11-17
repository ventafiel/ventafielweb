'use client'

import { Ecommerce } from '../ApiConfi'

export const GetPromocionesApp = async ({ empresaId, sucursalId }) => {
  const query = new URLSearchParams({
    empresaId: String(empresaId),
    sucursalId: String(sucursalId)
  })

  const response = await fetch(`${Ecommerce}/Banners/GetPromocionesApp?${query}`, {
    method: 'GET',
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  })

  if (!response.ok) {
    throw new Error(`No se pudieron cargar las promociones: HTTP ${response.status}`)
  }

  return response.json()
}

/**
 * GET /api/Banners/GetBanners
 * @param {{ empresaid: number }} params
 * @returns {Promise<Array>}
 */
export const GetBanners = async params => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${Ecommerce}/Banners/GetBanners?empresaid=${params.empresaid}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    console.error('Error al obtener banners:', error)
    throw new Error(error)
  }
}

/**
 * POST /api/Banners/AddBanner
 * @param {Object} body
 * @returns {Promise<void>}
 */
export const AddBanner = async body => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${Ecommerce}/Banners/AddBanner`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))

      throw new Error(err.message || 'Error al crear banner')
    }
  } catch (error) {
    console.error('Error al crear banner:', error)
    throw error
  }
}

/**
 * PUT /api/Banners/UpdateBanner
 * @param {Object} body
 * @returns {Promise<void>}
 */
export const UpdateBanner = async body => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${Ecommerce}/Banners/UpdateBanner`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))

      throw new Error(err.message || 'Error al actualizar banner')
    }
  } catch (error) {
    console.error('Error al actualizar banner:', error)
    throw error
  }
}

/**
 * DELETE /api/Banners/DeleteBanner
 * @param {{ empresaId: number, id: number }} params
 * @returns {Promise<void>}
 */
export const DeleteBanner = async params => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(
      `${Ecommerce}/Banners/DeleteBanner?empresaId=${params.empresaId}&id=${params.id}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))

      throw new Error(err.message || 'Error al eliminar banner')
    }
  } catch (error) {
    console.error('Error al eliminar banner:', error)
    throw error
  }
}
