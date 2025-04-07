import { RentaApi } from '../ApiConfi'


export const getAllActivoCategoriaByEmpresaId = async (empresaId) => {
    const token = localStorage.getItem('Token');
 
    if (!token) {
      throw new Error('Token no encontrado en el almacenamiento local.');
    }
  
    try {
      if (!empresaId) {
        throw new Error('El parámetro empresaId es requerido.');
      }
  
      
  
      const url = `${RentaApi}/ActivoCategoria/GetAllActivoCategoriaByEmpresaId?empresaId=${empresaId}`;
      
      
  
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
  
      
  
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
      }
  
      const data = await response.json();

      
  
      return data;
    } catch (error) {
      console.error('Error en getAllActivoCategoriaByEmpresaId:', error);
      throw error;
    }
  };
  
  

  export const DeleteActivosCategoriaById = async id => {
    const { token } = localStorage.getItem('Token');
  
    try {
        const url = `${RentaApi}/ActivoCategoria/DeleteById?id=${id}`;

        const respuesta = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        });

        if (!respuesta.ok) {
            const errorText = await respuesta.text();
            
            throw new Error(`Error en la respuesta del servidor: ${errorText}`);
        }

        return { success: true, message: "Categoría eliminada correctamente" };
    } catch (error) {
        console.error('Error al eliminar la categoría de activo:', error);
        throw new Error(`Hubo un problema al eliminar la categoría de activo: ${error.message}`);
    }
};



export const CreateActivosCategoria = async (empresaId,nombre, description) => {
  const { token } = localStorage.getItem('Token');

  try {
      const url = `${RentaApi}/ActivoCategoria/Create`;

      const respuesta = await fetch(url, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ empresaId,nombre,description }) 
      });

      if (!respuesta.ok) {
          const errorText = await respuesta.text();

          throw new Error(`Error en la respuesta del servidor: ${errorText}`);
      }

      const resp = await respuesta.json();

      return resp;
  } catch (error) {
      console.error('Error al crear la categoría de activo:', error);
      throw new Error(`Hubo un problema al crear la categoría de activo: ${error.message}`);
  }
};



export const ActivoCategoriaUpdate = async (Id, empresaId, nombre, description) => {
  const token = localStorage.getItem('Token')?.token; 

  try {
    const url = `${RentaApi}/ActivoCategoria/Update?id=${Id}`;

    const respuesta = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ empresaId, nombre, description })
    });

    if (!respuesta.ok) {
      const errorText = await respuesta.text();

      throw new Error(`Error en la respuesta del servidor: ${errorText}`);
    }

   
    const contentType = respuesta.headers.get('Content-Type');

    if (contentType && contentType.includes('application/json')) {
      const resp = await respuesta.json();

      return resp;
    } else {
     
      return { id: Id, success: true };
    }
  } catch (error) {
    console.error('Error al actualizar la categoría de activo:', error);
    throw new Error(`Hubo un problema al actualizar la categoría de activo: ${error.message}`);
  }
};
