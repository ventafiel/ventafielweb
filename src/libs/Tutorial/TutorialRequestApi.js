import { EmpresaApI } from '../ApiConfi'

export const GetVideoDuration = async params => {
  const link = params.split(/=(.*?)(?:&|$)/).filter(Boolean)
  const id = link.length > 0 ? link[1] : ''

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?id=${id}&key=AIzaSyAyL7PszUbORErFuHqOHWmcZut4TCXpyxI&part=snippet,contentDetails,statistics,status`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetTutorial = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Tutorial/GetTutorial?producto=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertTutorial = async params => {
  const data = {
    titulo: params.titulo,
    descripcion_principal: params.descripcion_principal,
    descripcion_secundaria: params.descripcion_secundaria,
    producto: params.producto,
    modulo: params.modulo,
    link: params.link,
    duracion: params.duracion,
    isActive: 1
  }

  try {
    const token = localStorage.getItem('token');

    await fetch(`${EmpresaApI}/Tutorial/InsertTutorial`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateTutorial = async params => {
  const data = {
    id: params.id,
    titulo: params.titulo,
    descripcion_principal: params.descripcion_principal,
    descripcion_secundaria: params.descripcion_secundaria,
    producto: params.producto,
    modulo: params.modulo,
    link: params.link,
    duracion: params.duracion,
    isActive: 1
  }

  try {
    const token = localStorage.getItem('token');

    await fetch(`${EmpresaApI}/Tutorial/UpdateTutorial?id=${data.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteTutorial = async params => {
  try {
    const token = localStorage.getItem('token');

    await fetch(`${EmpresaApI}/Tutorial/DeleteTutorial?id=${params.id}&producto=${params.producto}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })
  } catch (error) {
    throw new Error(error)
  }
}
