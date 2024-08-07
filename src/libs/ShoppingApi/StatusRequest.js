import { Ecommerce } from '../ApiConfi'

export const GetStatus = async () => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Status`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
