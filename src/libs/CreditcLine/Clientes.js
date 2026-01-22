import { lineacredito, TicketsApi } from '../ApiConfi'

export const GetClientesLineacredito = async params => {
  try {
    const token = localStorage.getItem('Token');
    const respuesta = await fetch(`${TicketsApi}/tickets/GetClientes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        clienteid: params.clienteid,
        estado: params.estado,
        fechaCreacion: params.fechaCreacion,
        usuarioid: params.usuarioid,
        rows: params.rows,
        page: params.page,
        cxcFilter: params.cxcFilter,
        fechaCorteCxc: params.fechaCorteCxc,
        Tipo: params.Tipo == 'todos' ? null : params.Tipo
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ReporteConsumosParaCliente = async params => {
  try {
    const token = localStorage.getItem('Token');
    const response = await fetch(`${lineacredito}/perfilCliente/ReporteConsumosParaCliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ConsumosParaClienteResumen = async params => {
  try {
    const token = localStorage.getItem('Token');
    const response = await fetch(`${lineacredito}/perfilCliente/ReporteResumenConsumos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ReporteConsumosTarjeta = async params => {
  try {
    const token = localStorage.getItem('Token');
    const response = await fetch(`${lineacredito}/perfilCliente/ReporteConsumosTarjeta`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ReporteConsumosTarjetasCards = async paramsCard => {
  try {
    const token = localStorage.getItem('Token');
    const queryParams = new URLSearchParams(paramsCard).toString() // Convertir params a query string

    const response = await fetch(`${lineacredito}/perfilCliente/DetalleTarjetasConsumosCards?${queryParams}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status} - ${response.statusText}`)
    }

    return await response.json()
  } catch (err) {
    console.error('Error en ReporteConsumosTarjetasCards:', err)
    throw err
  }
}
