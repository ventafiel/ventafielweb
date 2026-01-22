'use client'

import { GiftCardApi } from '../ApiConfi'



export const GetConsumoGiftcard = async ({ empresaId, tarjetaId, fechaInicio, fechaFin }) => {
  

  try {
    const url = `${GiftCardApi}/giftcard/GetConsumoGiftcard?empresaId=${empresaId}&tarjetaId=${tarjetaId}&fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`;

    const token = localStorage.getItem('Token');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
    });

    const text = await response.text(); 
  
    try {
      const data = JSON.parse(text); 
    
      return data;
    } catch (parseError) {
      throw new Error(`La respuesta no es JSON válido: ${text}`);
    }
  } catch (error) {
 
    throw new Error(error.message);
  }
};


export const GetObtenerBoletos = async ({ tarjetaId, empresaId, fecha_creacion }) => {
  

  const url = `${GiftCardApi}/perfilCliente/GetObtenerBoletos?tarjetaid=${tarjetaId}&empresaid=${empresaId}&fecha_creacion=${fecha_creacion}`;

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
    });

    const text = await response.text();

    try {
      const data = JSON.parse(text);

      return data;
    } catch (parseError) {
      throw Error(`La respuesta no es JSON válido: ${text}`);
    }
  } catch (error) {
  
    throw Error(error.message);
  }
};
