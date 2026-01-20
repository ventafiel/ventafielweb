import { lineacredito } from '../ApiConfi'

export const GetPanel = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/GetPanelCards`, {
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
