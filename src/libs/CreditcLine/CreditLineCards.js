import { lineacredito } from '../ApiConfi'

export const GetCreditLineRechargeCards = async params => {
  try {
    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/ReporteClienteRecargaCards?empresaid=${params.empresaid}&clienteid=${params.clienteid}`,
      {
        method: 'GET',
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

export async function getTarjetasPorClienteID(clienteID) {
  try {
    const response = await fetch(`${lineacredito}/perfilCliente/GetTarjetasPorClienteID?clienteID=${clienteID}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo tarjetas:', error)

    return null
  }
}

// ! Esto trae la data de los cards de perfil cliente en la tabla tarjetas

export async function GetInfoTarjetasParaCards(params) {
  try {
    const response = await fetch(
      `${lineacredito}/perfilCliente/GetInfoTarjetasParaCards?clienteID=${params.clienteID}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo tarjetas:', error)

    return null
  }
}

export const ReporteRecarga = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilProveedor/ReporteRecargas`, {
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

export const ReporteEstadoDeCuentaClienteDetalle = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilProveedor/ReporteEstadoDeCuentaClienteDetalle`, {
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

export const ReporteCalificaciones = async params => {
  try {
    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/ReporteDeCalificaciones?rnc_empresa=${params.rnc_empresa}&rnc_sucursal=${params.rnc_sucursal}&search=${params.search}&rows=${params.rows}&page=${params.page}`,
      {
        method: 'GET',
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

export const GetSucursalesByRncReal = async params => {
  try {
    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/GetSucursalesByRncReal?rnc_real=${params.rnc_real}`,
      {
        method: 'GET',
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

export async function getResumenConsumo(params) {
  try {
    const response = await fetch(`${lineacredito}/perfilProveedor/ReporteResumenDeConsumos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo consumos:', error)

    return null
  }
}

export async function getResumenConsumoCards(params) {
  try {
    const response = await fetch(
      `${lineacredito}/perfilProveedor/ReporteResumenDeConsumosCards?rncSucursal=${params.RNC}&year=${params.YEAR}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo cards de consumos:', error)

    return null
  }
}
