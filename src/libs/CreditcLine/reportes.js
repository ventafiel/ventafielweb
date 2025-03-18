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

///-------Empresa-----//////

export const ReporteGetEmpresasPrepago = async () => {
  //const { usuarioId } = params;
  const { token } = localStorage.getItem('Token')
  const { usuarioid } = JSON.parse(localStorage.getItem('Values') || '{}')

  try {
    const url = `${lineacredito}/perfilProveedor/GetEmpresasPrepago?usuarioId=${encodeURIComponent(usuarioid)}`

    // console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    console.log('Esto es la respuesta: ', resp)

    return resp
  } catch (error) {
    console.error('Error al obtener las empresas prepago:', error)
    throw new Error(`Hubo un problema al obtener las empresas prepago: ${error.message}`)
  }
}

///-------Filtro Cliente de reporte consumo-----//////

export const GetClientesReporteConsumo = async rnc => {
  const { token } = localStorage.getItem('Token')
  const { usuarioid } = JSON.parse(localStorage.getItem('Values') || '{}')

  try {
    const url = `${lineacredito}/perfilCliente/GetClientes?usuarioId=${encodeURIComponent(usuarioid)}&rnc=${encodeURIComponent(rnc)}`

    //  console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    console.log('Esto es la respuesta: ', resp)

    return resp
  } catch (error) {
    console.error('Error al obtener los clientes del reporte de consumo:', error)
    throw new Error(`Hubo un problema al obtener los clientes: ${error.message}`)
  }
}

///-------------------OperarioAndTerminales-----------------------////

export const GetOperarioAndTerminales = async rnc => {
  const { token } = localStorage.getItem('Token')

  try {
    const url = `${lineacredito}/perfilProveedor/GetOperarioAndTerminales?rnc=${encodeURIComponent(rnc)}`

    //  console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    return resp
  } catch (error) {
    console.error('Error al obtener los operarios y terminales:', error)
    throw new Error(`Hubo un problema al obtener los operarios y terminales: ${error.message}`)
  }
}

// Recargas y pagos
export const GetRecargasPagoCards = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteRecargasYPagoCards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRecargasPagos = async params => {
  try {
    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/ReporteRecargasPagos?pageNumber=${params.pageNumber}&pageSize=${params.pageSize}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          empresaid: params.empresaid,
          clienteid: 162
        })
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
