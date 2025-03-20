
import { ReferidosApi } from '../ApiConfi'

export const PostReferidosInvitado = async (payload) => {
  try {
    // Obtener el token del localStorage (solo en el cliente)
    let token = null;

    if (typeof window !== 'undefined') {
      const tokenData = localStorage.getItem('Token');

      if (tokenData) {
        try {
          token = JSON.parse(tokenData).token;
        } catch (e) {
          console.warn('Error al parsear el token', e);
        }
      }
    }

    // Realizar la petición al API
    const response = await fetch(`${ReferidosApi}/Referidos/InsertLinkReferidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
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
      console.warn('La respuesta no pudo ser parseada como JSON, pero la operación fue exitosa');

    
  
      return {
        status: 200,
        message: 'Te Has registrado como referido 🤝'
      };
    }
  } catch (error) {
    // Error general en la petición
    console.error('Error al enviar referido:', error);
    
return {
      status: 500,
      message: 'Error de conexión. Por favor, inténtalo de nuevo más tarde.'
    };
  }
};

