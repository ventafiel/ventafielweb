'use client'

import { ApiPortalWeb } from "../ApiConfi"

export const getToken = async () => {
  const data = new URLSearchParams()

  // Esto se debe poner en un .env.
  data.append('grant_type', 'password')
  data.append('username', 'agreyes@magycorp.com')
  data.append('password', 123456)

  const baseUrl = ApiPortalWeb

  try {
    const response = await fetch(`${baseUrl}/Token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: data
    })

    const tokenData = await response.json()

    return tokenData.access_token
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertSolicitud = async params => {
  const token = await getToken()

  let formData = new FormData()

  formData.append('ClientCode', params.ClientCode)
  formData.append('productCode', params.productCode)
  formData.append('moduleCode', params.moduleCode)
  formData.append('cantidad', params.cantidad)
  formData.append('serviceTypeId', params.serviceTypeId)
  formData.append('companyCode', params.companyCode)
  formData.append('comentary', params.comentary)
  formData.append('Status', params.status)
  formData.append('validate', params.validate)
  formData.append('reference', params.reference)
  formData.append('contactCode', params.contactCode)
  formData.append('salesPersoneCode', params.sellerId)
  formData.append('userID', params.userID)
  formData.append('IsVentafiel', 1)

  /* if (params.file) {
    formData.append('file', params.file[0])
  } */

    const baseUrl = ApiPortalWeb

  try {
    const response = await fetch(`${baseUrl}/api/Solicitudes/Ventafiel/NewSolicitud`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    })

    return response.json()
  } catch (error) {}
}

export const CancelSolicitud = async params => {
  const token = await getToken()
  const comment = 'Se cancelo la solicitud'
  const userAccount = 'Anderson Gomez'

   const baseUrl = ApiPortalWeb

  try {
    const response = await fetch(
      `${baseUrl}/api/Solicitudes/CancelSolicitud?requestId=${params}&userAccount=${userAccount}&comment=${comment}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const postEnviarATennos = async params => {
  const token = await getToken()
  let formData = new FormData()

  // Campos mínimos requeridos para enviar a tennos
  formData.append('ClientCode', params.ClientCode)
  formData.append('companyCode', params.companyCode)
  formData.append('contactCode', params.contactCode)
  formData.append('serviceTypeId', params.serviceTypeId)

   const baseUrl = ApiPortalWeb

  try {
    const response = await fetch(`${baseUrl}/api/Solicitudes/Ventafiel/NewSolicitud`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
