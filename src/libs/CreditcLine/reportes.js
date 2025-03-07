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
