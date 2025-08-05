'use client'

import { GiftCardApi } from '../ApiConfi'

export const GetMontoAbiertoIsActive = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/MontoAbiertoIsActive?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllMontos = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/GetAllMontos?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const CreateMonto = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/CreateMonto`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaId: params.empresaId,
        monto: params.monto,
        usuarioId: params.usuarioId,
        createdBy: params.createdBy
      })
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const DeleteMonto = async params => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/DeleteMonto?id=${params.id}&empresaid=${params.empresaid}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE'
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)``
  }
}

export const ActivarMontoAbierto = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/ActivarMontoAbierto?empresaId=${params}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const DesactivarMontoAbierto = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/DesactivarMontoAbierto?empresaId=${params}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
