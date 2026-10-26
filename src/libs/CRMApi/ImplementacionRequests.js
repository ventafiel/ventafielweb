import { CrmApi } from '../ApiConfi';

// Endpoints del módulo de Implementación (viven en el controlador /CRM/Negociaciones).

// Listado de negociaciones ganadas con el campo porcentajeImplementacion.
export const GetSupervisionImplementacion = async (sellerId = 0, year = 0) => {
  try {
    const token = localStorage.getItem('Token');
    const sellerIdParam = Number(sellerId) || 0;
    const url = `${CrmApi}/CRM/Negociaciones/GetSupervisionImplementacion?sellerId=${sellerIdParam}&year=${year}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener supervisión de implementación:', error);
    throw error;
  }
};

// Detalle de un deal: las 13 acciones de implementación con su estado actual.
export const GetDetalleImplementacion = async (dealId) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/GetDetalleImplementacion?dealId=${dealId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener detalle de implementación:', error);
    throw error;
  }
};

// Actualiza el estado de una acción específica.
// body: { ImplementacionDealAccionId, Estado, UpdatedBy } (Estado numérico: 0=No completada, 1=Completada, 2=No aplica)
export const UpdateEstadoImplementacion = async (body) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/UpdateEstadoImplementacion`;

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al actualizar estado de implementación:', error);
    throw error;
  }
};
