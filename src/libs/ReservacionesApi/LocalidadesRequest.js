import { ReservacionesApi } from '../ApiConfi'

export const GetLocalidades = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Localidades/GetLocalidades?empresaid=${empresaId}${sucursalQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetLocalida = async params => {
  try {
    const isObjectParams = typeof params === 'object' && params !== null
    const empresaId = isObjectParams ? params.empresaId : params
    const rawSucursalId = isObjectParams ? (params.sucursalId ?? params.SucursalId) : undefined
    const hasSucursalFilter = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0
    const sucursalQuery = hasSucursalFilter ? `&sucursalId=${Number(rawSucursalId)}` : ''

    const response = await fetch(`${ReservacionesApi}/Localidades/GetLocalida?empresaid=${empresaId}${sucursalQuery}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const CreateLocalidad = async params => {
  try {
    await fetch(`${ReservacionesApi}/Localidades/CreateLocalidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaId: params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId,
        nombre: params.nombre,
        price: params.price,
        imG_url: params.image,
        isEnable: true,
        Enable_Precio: false
      })
    })
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const UpdateLocalidad = async params => {
  try {
    await fetch(`${ReservacionesApi}/Localidades/UpdateLocalidad`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        empresaId: params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId,
        nombre: params.nombre,
        price: params.price,
        imG_url: params.image,
        usuarioid: params.usuarioid
      })
    })
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

/**
 * Actualiza los flags de una zona usando el contrato completo esperado por backend.
 *
 * @param {Object} params Payload de actualizacion.
 * @param {number} params.id Id de la zona.
 * @param {number} params.empresaId Id de empresa.
 * @param {string} params.nombre Nombre de la zona.
 * @param {number} params.price Precio de la zona.
 * @param {boolean} params.isEnable Estado de disponibilidad.
 * @param {boolean} params.enable_Precio Estado de aplica precio.
 * @param {string} params.imG_url Url de imagen.
 * @param {number} params.usuarioid Id del usuario que ejecuta la accion.
 * @returns {Promise<boolean>} `true` cuando la API responde correctamente.
 */
export const Update_isEnable = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Localidades/Update_isEnable`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        empresaId: params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId,
        nombre: params.nombre,
        price: params.price,
        isEnable: params.isEnable,
        enable_Precio: params.enable_Precio,
        imG_url: params.imG_url,
        usuarioid: params.usuarioid
      })
    })

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    return true
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

/**
 * Actualiza el flag de aplica precio en zonas.
 * Se mantiene el payload completo por compatibilidad con validaciones de backend.
 *
 * @param {Object} params Payload de actualizacion.
 * @param {number} params.id Id de la zona.
 * @param {number} params.empresaId Id de empresa.
 * @param {string} params.nombre Nombre de la zona.
 * @param {number} params.price Precio de la zona.
 * @param {boolean} params.isEnable Estado de disponibilidad.
 * @param {boolean} params.enable_Precio Estado de aplica precio.
 * @param {string} params.imG_url Url de imagen.
 * @param {number} params.usuarioid Id del usuario que ejecuta la accion.
 * @returns {Promise<boolean>} `true` cuando la API responde correctamente.
 */
export const Update_Enable_Precio = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Localidades/Update_Enable_Precio`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        empresaId: params.empresaId,
        SucursalId: params.SucursalId ?? params.sucursalId,
        nombre: params.nombre,
        price: params.price,
        isEnable: params.isEnable,
        enable_Precio: params.enable_Precio,
        imG_url: params.imG_url,
        usuarioid: params.usuarioid
      })
    })

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    return true
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}

export const DeleteLocalidad = async params => {
  try {
    const response = await fetch(
      `${ReservacionesApi}/Localidades/DeleteLocalidad?ID=${params.ID}&EmpresaId=${params.EmpresaId}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE'
      }
    )

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} ${response.statusText}`)
    }

    return true
  } catch (error) {
    // console.log('Error: ', error)
    throw new Error(error)
  }
}
