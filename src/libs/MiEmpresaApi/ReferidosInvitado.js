
import { EmpresaApI,CrmApi } from '../ApiConfi'

export const PostReferidosInvitado = async (payload) => {
  try {

    // Obtener el token del localStorage (solo en el cliente)
    // let token = null;

    if (typeof window !== 'undefined') {
      const tokenData = localStorage.getItem('Token');

      if (tokenData) {
        try {
          // token = JSON.parse(tokenData).token;
        } catch (e) {
          
          throw new Error('Error al parsear el token', e)
        }
      }
    }

    // Realizar la petición al API
    
    const response = await fetch(`${EmpresaApI}/Referidos/InsertLinkReferidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'

        // ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify(payload)
    });

    // Si la respuesta no es exitosa (códigos 200-299), manejamos el error
    if (!response.ok) {
      const errorText = await response.text();

      return {
        status: response.status,
        message: `Error del servidor: ${errorText || response.statusText}`
      };
    }

    // Si la respuesta está vacía o no es JSON, devolvemos éxito sin intentar parsear
    const contentType = response.headers.get('content-type');
    const contentLength = response.headers.get('content-length');
    
    if (!contentType || !contentType.includes('application/json') || contentLength === '0') {
      return {
        status: 200,
        message: 'Operación completada exitosamente'
      };
    }
    
    // Intentamos parsear la respuesta como JSON
    try {
      const data = await response.json();

      return {
        status: 200,
        ...data
      };
    } catch (jsonError) {
     
      throw new Error('La respuesta no pudo ser parseada como JSON, pero la operación fue exitosa ', jsonError)
    
  
      return {
        status: 200,
        message: 'Te Has registrado como referido '
      };
    }
  } catch (error) {
    // Error general en la petición
    
return {
      status: 500,
      message: 'Error de conexión. Por favor, inténtalo de nuevo más tarde.'
    };
  }
};


export const GetEmpresaLinkID = async ({ empresaid }) => {
  const token = localStorage.getItem('Token');

  if (!token) {
    throw new Error('Token no encontrado en el almacenamiento local.');
  }

  try {
    const url = `${CrmApi}/CRM/Vendedores/GetEmpresaLinkID?EmpresaID=${encodeURIComponent(empresaid)}`;
    
    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
        
        // Authorization: `Bearer ${token}`,
      },
    });
    
    if (!respuesta.ok) {
      const errorText = await respuesta.text();
      
      throw new Error(`Error en la respuesta del servidor: ${errorText}`);
    }

    return await respuesta.json();
  } catch (error) {
    throw new Error(`Hubo un problema al obtener la APP ${error.message}`);
  }
};
