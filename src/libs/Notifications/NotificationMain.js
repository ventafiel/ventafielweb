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
  console.log('params test: ', params);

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
    console.log('error en notificaciones: ', error);
    throw new Error(error);
  }
};