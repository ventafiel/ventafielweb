import { ReservacionesApi } from '../ApiConfi'

export const GetLocalidades = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReservacionesApi}/Localidades/GetLocalidades?empresaid=${params}`, {
      method: 'GET',
      headers: {  
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const GetLocalida = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${ReservacionesApi}/Localidades/GetLocalida?empresaid=${params}`, {
      method: 'GET',
      headers: {  
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const CreateLocalidad = async params => {
  try {
    const token = localStorage.getItem('Token');

    await fetch(`${ReservacionesApi}/Localidades/CreateLocalidad`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaId: params.empresaId,
        nombre: params.nombre,
        price: params.price,
        imG_url: params.image,
        isEnable: true,
        Enable_Precio: false
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const UpdateLocalidad = async params => {
  try {
    await fetch(`${ReservacionesApi}/Localidades/UpdateLocalidad`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        id: params.id,
        empresaId: params.empresaId,
        nombre: params.nombre,
        price: params.price,
        imG_url: params.image,
        usuarioid: params.usuarioid
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const Update_isEnable = async params => {
  try {
await fetch(`${ReservacionesApi}/Localidades/Update_isEnable`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        empresaId: params.empresaId,
        isEnable: params.isEnable
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const Update_Enable_Precio = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    await fetch(`${ReservacionesApi}/Localidades/Update_Enable_Precio`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        id: params.id,
        empresaId: params.empresaId,
        enable_Precio: params.Enable_Precio
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}
