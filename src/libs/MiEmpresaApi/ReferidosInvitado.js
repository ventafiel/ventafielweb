
import { ReferidosApi } from '../ApiConfi'

export const PostReferidosInvitado = async (params) => {
  try {
    const response = await fetch(`${ReferidosApi}/Referidos/Referidos/InsertLinkReferidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        usuarioId: params.usuarioId,
        empresaId: params.empresaId,
        nombre: params.nombre,
        email: params.email, 
      }),
    });

    if (!response.ok) {
        const errorMessage = await response.text();

        throw new Error(`Error ${response.status}: ${errorMessage}`);
      }

    // Retornar el JSON de la respuesta si es exitoso
    return await response.json();
  } catch (error) {
    console.error('Error en PostReferidosInvitado:', error);
    throw error; 
  }
};
