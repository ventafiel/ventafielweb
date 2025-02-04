import { TicketsApi } from '../ApiConfi'

export const GetCreditLineRechargeCards = async params => {
  try {
    const respuesta = await fetch(`${TicketsApi}/tickets/GetCreditLineRechargeCards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
