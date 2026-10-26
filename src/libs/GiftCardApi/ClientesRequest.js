'use client'

import { GiftCardApi } from '../ApiConfi'

export const GetAllClients = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/GetBeneficiarioTarjetasByEmpresa?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const CountBeneficiarios = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/CountBeneficiarios?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const GetAllCardsClients = async params => {
  try {
    const response = await fetch(`${GiftCardApi}/giftcard/GetClientesActivos?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const ActivateCard = async params => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/ActivarCard?tarjetaId=${params.tarjetaid}&rnc=${params.rnc}&empresaid=${params.empresaid}&usuarioid=${params.usuarioid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const InactivateCard = async params => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/DesactivarCard?tarjetaId=${params.tarjetaid}&rnc=${params.rnc}&empresaid=${params.empresaid}&usuarioid=${params.usuarioid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const AnularCard = async params => {
  try {
    const response = await fetch(
      `${GiftCardApi}/giftcard/AnularCard?tarjetaId=${params.tarjetaid}&rnc=${params.rnc}&empresaid=${params.empresaid}&usuarioid=${params.usuarioid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const EditarCard = async params => {
  try {
    const searchParams = new URLSearchParams({
      tarjetaId: params.tarjetaId,
      nombre: params.nombre,
      cedula: params.cedula,
      correo: params.correo,
      empresaid: params.empresaid,
      usuarioid: params.usuarioid
    });

    const response = await fetch(
      `${GiftCardApi}/giftcard/EditarCard?${searchParams.toString()}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}