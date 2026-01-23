'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetEmpresaInfo = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/GetEmpresaInfo?empresaid=${params}`, {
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

export const GetUsuariosTerminales = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosTermianl?rncEmpresa=${params}`, {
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

export const GetUsuariosPlataforma = async params => {
  try {
    const token = localStorage.getItem('token');  

    const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosPlataforma?rncEmpresa=${params}`, {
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

export const GetTerminales = async params => {
  try {
    const token = localStorage.getItem('token'); 

    const response = await fetch(`${EmpresaApI}/Empresas/GetTerminales?rncEmpresa=${params}`, {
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

export const GetTerminalesCards = async params => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/GetTerminalesCard?rncEmpresa=${params}`, {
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

export const GetInfoKeys = async params => {
  try {
    const  token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/GetInfoKeys?empresaid=${params}`, {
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

export const CreateNewKeyCompany = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/CreateNewKeyCompany`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}


export const ActivatePaymentMethod = async (empresaId, paymentMethod) => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/ActivatePaymentMethod`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({ empresaId, paymentMethod })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}



export const GetPreguntas = async params => {
    try{
      const token = localStorage.getItem('token');

        const response = await fetch(`${EmpresaApI}/Empresas/PreguntasRespuestas?empresaId=${params}`, {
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

export const CreatePregunta = async (params) => {
    try{
        const response = await fetch(`${EmpresaApI}/Empresas/InsertPreguntaFrecuente`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token.slice(1, -1)}` 
            },
            body: JSON.stringify(params)
        })

        return response.json()
    } catch (error) {
        throw new Error(error)
    }
}

export const UpdatePregunta = async (params) => {
    try{
      const token = localStorage.getItem('token');

        const response = await fetch(`${EmpresaApI}/Empresas/UpdatePreguntaFrecuente`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token.slice(1, -1)}`
            },
            body: JSON.stringify(params)
        })

        return response.json()
    } catch (error) {
        throw new Error(error)
    }
}

export const DeletePregunta = async (id) => {
    try{
      const token = localStorage.getItem('token');

        const response = await fetch(`${EmpresaApI}/Empresas/DeletePreguntaFrecuente?id=${id}`, {
            method: 'DELETE',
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
