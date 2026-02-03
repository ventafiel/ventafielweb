'use client'

import { EmpresaApI, notificacionesApi } from '../ApiConfi'

export const NotificationList = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Notification/NotificationList`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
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
    const response = await fetch(`${EmpresaApI}/Notification/IsReadNotification`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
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

    return response.json();
  } catch (error) {
   
    throw new Error(error);
  }
};



export const NotificationSendUser = async params => {
  try {
    const response = await fetch(`${notificacionesApi}/notifications/send-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaId: params.empresaId || 0,
        usuarioId: params.usuarioId || 0,
        title: params.title || '',
        body: params.body || '',
        imageUrl: params.imageUrl || ''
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