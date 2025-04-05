import { renta } from '../ApiConfi'

export const CreateActivo = async params => {
  try {
    const response = await fetch(`${renta}/Activo/CreateActivo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}
