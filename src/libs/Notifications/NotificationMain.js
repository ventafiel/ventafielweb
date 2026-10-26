'use client'

import { EmpresaApI, notificacionesApi } from '../ApiConfi'

export const NotificationList = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${EmpresaApI}/Notification/NotificationList`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const IsReadNotification = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${EmpresaApI}/Notification/IsReadNotification`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}



export const NotificationFirebaseApps = async params => {
  try {
    const response = await fetch(`${notificacionesApi}/notifications/send-massive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    });

    const data = await response.json();

    if (!response.ok || data?.success === false) {
      throw new Error(data?.message || 'Error al enviar la notificación masiva');
    }

    return data;
  } catch (error) {
    throw new Error(error);
  }
};

export const GetNotificationJobStatus = async jobId => {
  try {
    const response = await fetch(`${notificacionesApi}/notifications/jobs/${jobId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data?.message || 'Error al consultar el estado de la notificación');

      error.status = response.status;

      throw error;
    }

    return data;
  } catch (error) {
    throw error;
  }
};

export const NotificationScheduleMassive = async params => {
  try {
    const response = await fetch(`${notificacionesApi}/notifications/schedule-massive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    });

    return response.json();
  } catch (error) {
    throw new Error(error);
  }
};



export const NotificationSendUser = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${notificacionesApi}/notifications/send-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaId: params.empresaId || 0,
        usuarioId: params.usuarioId || 0,
        title: params.title || '',
        body: params.body || '',
        imageUrl: params.imageUrl || '',
        productId: params.productId || 0,
        actionType: params.actionType || '',
        orderId: params.orderId || 0,
        reservationId: params.reservationId || 0
      })
    });

    if (!response.ok) {
      throw new Error('Error al enviar la notificación');
    }

    return response.json();
  } catch (error) {
    console.error('Error al enviar notificación:', error);
    throw new Error(error);
  }
};

export const GetNotificacionesTable = async (empresaId) => {
  try {

    const response = await fetch(`${notificacionesApi}/Notificacionestable/${empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al obtener las notificaciones');
    }

    return response.json();
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    throw new Error(error);
  }
};

export const GetNotificationMetrics = async id => {
  try {
    const response = await fetch(`${notificacionesApi}/notifications/${id}/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al obtener las métricas de la notificación');
    }

    return response.json();
  } catch (error) {
    console.error('Error al obtener métricas:', error);
    throw new Error(error);
  }
};

export const UpdateNotificationStatus = async (notificacionId, status) => {
  try {
    const response = await fetch(`${notificacionesApi}/notifications/updateStatus`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        notificacionId,
        notificationId: notificacionId,
        status,
        estado: status
      })
    });

    if (!response.ok) {
      throw new Error('Error al actualizar estado de la notificación');
    }

    return response.json();
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    throw new Error(error);
  }
};

export const NotificationDelete = async id => {
  try {
    const response = await fetch(`${notificacionesApi}/notifications/delete/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al inactivar la notificación');
    }

    return response.json();
  } catch (error) {
    console.error('Error al inactivar notificación:', error);
    throw new Error(error);
  }
};

