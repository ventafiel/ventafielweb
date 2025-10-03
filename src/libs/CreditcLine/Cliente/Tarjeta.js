import { lineacredito } from '../../ApiConfi'

export const ReporteTarjetas = async params => {
  try {
    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/ReporteTarjetas?pageNumber=${params.pageNumber}&pageSize=${params.pageSize}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(params.body)
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ReporteTarjetasCards = async params => {
  try {
    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/ReporteTarjetasCards?empresaid=${params.empresaid}&clienteid=${params.clienteid}&rnc_empresa=${params.rnc_empresa}`,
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

export const CancelarTarjeta = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/CancelarTarjeta`, {
      method: 'PUT',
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

export const recargarTarjeta = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/RecargarTarjeta`, {
      method: 'PUT',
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

export const DisminuirBalance = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/DisminuirBalance`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        clienteid: params.clienteid,
        empresaid: params.empresaid,
        tarjetaid: params.tarjetaid,
        monto: params.monto,
        concepto: params.concepto,
        usuarioid: params.usuarioid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ActivarAppBalance = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/ActivarAppBalance`, {
      method: 'PUT',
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

export const ReporteAuditoriaTarjetaEstado = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteAuditoriaTarjetaEstado`, {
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

export const GetTarjetaDetalle = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/TarjetaDetalle`, {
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

export const ReporteModificarTarjeta = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/ModificarTarjeta`, {
      method: 'PUT',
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

export const GetGrupos = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/GetGrupos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        clienteid: params,
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetSubgrupos = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/GetSubgrupos`, {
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

export const GetClienteEmpresaByUsuario = async params => {
  try {
    const respuesta = await fetch(`${lineacredito}/perfilCliente/GetClienteEmpresaByUsuario`, {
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
