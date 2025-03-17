import { lineacredito } from '../ApiConfi'

export const GetPanel = async params => {
  try {
    const response = await fetch(`${lineacredito}/perfilProveedor/GetPanelCards`, {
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
