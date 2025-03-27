import { lineacredito, TicketsApi } from '../ApiConfi'

export const GetClientesLineacredito = async params => {
  try {
    const respuesta = await fetch(`${TicketsApi}/tickets/GetClientes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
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
    const response = await fetch(`${lineacredito}/perfilCliente/ReporteConsumosParaCliente`, {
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

export const ConsumosParaClienteResumen = async params => {
  try {
    const response = await fetch(`${lineacredito}/perfilCliente/ReporteResumenConsumos`, {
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

export const ReporteConsumosTarjeta = async params => {
  try {
    const response = await fetch(`${lineacredito}/perfilCliente/ReporteConsumosTarjeta`, {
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

export const ReporteConsumosTarjetasCards = async params => {
  try {
    const response = await fetch(`${lineacredito}/perfilCliente/ReporteConsumosTarjetasCards`, {
      method: 'GET',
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
