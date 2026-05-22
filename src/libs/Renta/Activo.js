import { RentaApi } from '../ApiConfi'

export const CreateActivo = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${RentaApi}/Activo/CreateActivo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}


export const SaveImage = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(`${RentaApi}/Activo/SaveImage`, {
      method: 'PUT',
      body: JSON.stringify({
        activoId: params.activoId,
        imageUrl: params.imageUrl
      }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    const text = await response.text(); // obtenemos el cuerpo como texto
    
    return text ? JSON.parse(text) : null; // si hay contenido, lo parseamos
  } catch (err) {
    throw new Error(err.message || 'Error desconocido');
  }
};

export const GetAllActivoCategoriaByEmpresaId = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${RentaApi}/ActivoCategoria/GetAllActivoCategoriaByEmpresaId?empresaId=${params.empresaId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
           Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}
