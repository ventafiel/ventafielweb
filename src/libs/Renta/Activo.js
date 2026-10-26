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

    const text = await response.text();

    if (!response.ok) {
      throw new Error(`Error al guardar la imagen: ${response.status} ${text || response.statusText}`);
    }
    
    if (!text) return null;

    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (err) {
    throw new Error(err.message || 'Error desconocido');
  }
};

export const DeleteImage = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${RentaApi}/Activo/DeleteImage`, {
      method: 'DELETE',
      body: JSON.stringify({
        activoId: params.activoId,
        imageUrl: params.imageUrl
      }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    const text = await response.text();

    if (!response.ok) {
      throw new Error(`Error al eliminar la imagen: ${response.status} ${text || response.statusText}`);
    }

    if (!text) return null;

    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (err) {
    throw new Error(err.message || 'Error desconocido al eliminar la imagen');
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
