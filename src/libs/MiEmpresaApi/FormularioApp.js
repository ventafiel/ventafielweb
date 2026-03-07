'use client'

// import { link } from 'fs'

import { EmpresaApI } from '../ApiConfi'

export const GetFormularios = async params => {
  console.log(params)

  try {
    console.log({ params })

    // const token = localStorage.getItem('token'); 

    const response = await fetch(`${EmpresaApI}/Empresas/GetFormularios?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
        
        // Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertForm = async params => {
  try {
    const data = JSON.stringify({
      nombre: params.nombre,
      correoElectronicoContacto: params.correoElectronicoContacto,
      paginaWeb: params.paginaWeb,
      categoria: params.categoria,
      politicaPrivacidad: params.politicaPrivacidad,
      descripcionBreve: params.descripcionBreve,
      descripcionCompleta: params.descripcionCompleta,
      empresaid: params.empresaid
    })

    console.log('Datos a enviar en InsertForm:', data)

    await fetch(`${EmpresaApI}/Empresas/InsertForm`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: params.nombre,
        correoElectronicoContacto: params.correoElectronicoContacto,
        paginaWeb: params.paginaWeb,
        categoria: params.categoria,
        politicaPrivacidad: params.politicaPrivacidad,
        descripcionBreve: params.descripcionBreve,
        descripcionCompleta: params.descripcionCompleta,
        LinkAppStore: params.linkAppStore,
        empresaid: params.empresaid
      })
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateForm = async params => {
  console.log('Estos son los parametros', params)

  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateForm`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: params.id,
        nombre: params.nombre,
        correoElectronicoContacto: params.correoElectronicoContacto,
        paginaWeb: params.paginaWeb,
        categoria: params.categoria,
        politicaPrivacidad: params.politicaPrivacidad,
        descripcionBreve: params.descripcionBreve,
        descripcionCompleta: params.descripcionCompleta,
        LinkAppStore: params.linkAppStore,
        linkAppleStore: params.linkAppleStore,
        empresaid: params.empresaid
      })
    })

    if (!response.ok) {
     
      const errorData = await response.json().catch(() => null);

      throw new Error(errorData?.message || `Error: ${response.status} ${response.statusText}`);
    }
    
  
    return await response.json();
  } catch (error) {
    
    throw error;
  }
}
