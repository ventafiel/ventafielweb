import { ReservacionesApi, EmpresaApI } from '../ApiConfi'

export const GetServices = async params => {
  try {
    const response = await fetch(`${ReservacionesApi}/Services/GetServices?empresaid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const InsertPaymentRegistration = params => {
  try {
    fetch(`${EmpresaApI}/Empresas/InsertPaymentRegistration`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: params.description,
        methodPaymentId: params.methodPaymentId,
        amount: params.amount,
        paymentdate: params.paymentdate,
        status: params.status
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}

export const CreateServices = async params => {
  try {
    await fetch(`${ReservacionesApi}/Services/CreateServices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.Empresaid,
        nombre: params.Nombre,
        descripcion: params.Descripcion,
        duracion: params.Duracion,
        fechaCreacion: new Date(),
        precio: params.Precio
      })
    })
  } catch (error) {
    console.log('Error: ', error)
    throw new Error(error)
  }
}
