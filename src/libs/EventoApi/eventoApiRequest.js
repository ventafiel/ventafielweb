'use client'

import { evento } from '../ApiConfi'

export const GetEventos = async params => {
    try {
      const token = localStorage.getItem('Token'); 

      if (!token) {
        throw new Error('Token no encontrado en localStorage');
      }

      

      const response = await fetch(`${evento}/Eventos/GetEventos?empresaId=${params}`, {
        method: 'GET',
        headers: {
          Authorization : `Bearer ${token.slice(1, -1)}`,
          'Content-Type': 'application/json'
        }
      })
  
      return response.json()
    } catch (error) {
      throw new error(error)
    }
  }

export const CreateEvento = async (params) => {
    try{
        const token = localStorage.getItem('Token');

        const response = await fetch(`${evento}/Eventos/EventoCreate`,{
           method: 'POST',
          headers: {
            'Authorization': `Bearer ${token.slice(1, -1)}`,
            'Content-Type': 'application/json'
          },
            body: JSON.stringify(params)
        })

        if (!response.ok) {
            const errorText = await response.text();

            console.error('Error en la respuesta:', response.status, errorText);
            throw new Error(`Error ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();

        console.log('Evento creado exitosamente:', result);
        
        return result;
    }catch(error){
        console.error('Error al crear evento:', error);
        throw error;
    }
}


export const GetCategorias = async (params) => {
    try {
        const token = localStorage.getItem('Token');

        const response = await fetch(`${evento}/Eventos/GetCategorias?empresaId=${params}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token.slice(1, -1)}`,
                'Content-Type': 'application/json'
            }
        })

        return response.json()
    } catch (error) {
        throw new error(error)
    }
}

export const CreateCategoria = async (params) => {
    try {
        const token = localStorage.getItem('Token');

        const response = await fetch(`${evento}/Eventos/CreateCategoria`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token.slice(1, -1)}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(params)
        })

        return response.json()
    } catch (error) {
        throw new error(error)
    }
}

export const GetBoletos = async (params) => {
    try {
        const token = localStorage.getItem('Token');

        const response = await fetch(`${evento}/Eventos/GetBoletos?empresaId=${params}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token.slice(1, -1)}`,
                'Content-Type': 'application/json'
            }
        })

        return response.json()
    } catch (error) {
        throw new error(error)
    }
}