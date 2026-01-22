'use client'

import { lineacredito} from '../ApiConfi'


export const GetObtenerBoletos = async ({ tarjetaId, empresaId, fecha_creacion }) => {
    
  
    const params = new URLSearchParams();

    if (tarjetaId) params.append('tarjetaid', tarjetaId);
    if (empresaId) params.append('empresaid', empresaId);
    if (fecha_creacion) params.append('fecha_creacion', fecha_creacion);
  
    const url = `${lineacredito}/perfilCliente/GetObtenerBoletos?${params.toString()}`;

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
      
      throw  Error(error.message);
    }
  };
  