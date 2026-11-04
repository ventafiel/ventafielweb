'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetTarifasDelivery = async empresaId => {
  try {
    const response = await fetch(`${EmpresaApI}/Tarifas/GetTarifas?empresaId=${empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Error ${response.status} al obtener las tarifas`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error in GetTarifasDelivery:', error)
    throw error
  }
}

export const UpdateTarifasDelivery = async payload => {
  try {
    const body = {
      empresaId: Number(payload.empresaId),
      costoDelivery: payload.costoDelivery !== '' ? Number(payload.costoDelivery) : null,
      costoServicios: payload.costoServicios !== '' ? Number(payload.costoServicios) : null,
      delivery_time: payload.delivery_time !== '' ? Number(payload.delivery_time) : null
    }

    const response = await fetch(`${EmpresaApI}/Tarifas/UpdateTarifas`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new Error(errorText || `Error ${response.status} al actualizar las tarifas`)
    }

    return await response.json().catch(() => ({ success: true }))
  } catch (error) {
    console.error('Error in UpdateTarifasDelivery:', error)
    throw error
  }
}
