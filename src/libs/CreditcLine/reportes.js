import { lineacredito } from '../ApiConfi'

export const GetConsumosReportes = async params => {
  try {
    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/GetConsumosReportes?rnc=${params.rnc}&clienteid=${params.clienteid}&empresaid=${params.empresaid}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetConsumosGPS = async params => {
  try {
    if (params.sucursal == 'Todos') params.sucursal = ''

    const respuesta = await fetch(`${lineacredito}/perfilProveedor/GetConsumosGPS`, {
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

export const GetConsumosGPSCards = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilProveedor/GetConsumosGPSCards?rnc_empresa=${params.empresa}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
