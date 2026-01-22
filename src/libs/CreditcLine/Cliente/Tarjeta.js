import { lineacredito } from '../../ApiConfi'

export const ReporteTarjetas = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/ReporteTarjetas?pageNumber=${params.pageNumber}&pageSize=${params.pageSize}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/ReporteTarjetasCards?empresaid=${params.empresaid}&clienteid=${params.clienteid}&rnc_empresa=${params.rnc_empresa}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/CancelarTarjeta`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/RecargarTarjeta`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/DisminuirBalance`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ActivarAppBalance`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteAuditoriaTarjetaEstado`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/TarjetaDetalle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ModificarTarjeta`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`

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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/GetGrupos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/GetSubgrupos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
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
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/GetClienteEmpresaByUsuario`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAccesosTarjeta = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/GetAccesosTarjeta?clienteid=${encodeURIComponent(params.clienteid)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAccesosActivosTarjeta = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/GetAccesosActivosTarjeta?clienteid=${encodeURIComponent(params.clienteid)}&usuarioid=${encodeURIComponent(params.usuarioid)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertarAccesoTarjetas = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/InsertarAccesoTarjetas?clienteid=${encodeURIComponent(params.clienteid)}&usuarioid=${encodeURIComponent(params.usuarioid)}&tarjetaid=${encodeURIComponent(params.tarjetaid)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    const text = await respuesta.text()

    return text ? JSON.parse(text) : null
  } catch (error) {
    throw new Error(error)
  }
}

export const EliminarAccesoTarjetas = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/EliminarAccesoTarjetas?clienteid=${encodeURIComponent(params.clienteid)}&usuarioid=${encodeURIComponent(params.usuarioid)}&tarjetaid=${encodeURIComponent(params.tarjetaid)}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    const text = await respuesta.text()

    return text ? JSON.parse(text) : null
  } catch (error) {
    throw new Error(error)
  }
}



//Tarjeta habiente

export const TarjetaHabienteInfo = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/InfoPerfilTarjeta?tarjetaid=${params.tarjetaid}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}


export const getMovimientosTarjetaHabiente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilTarjeta/MovimientosTarjeta?tarjetaid=${params.tarjetaid}&dias=${params.dias}&clienteid=${params.clienteid}`,
      {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const RecargarTarjeta = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilTarjeta/RecargasTarjetaHabiente?tarjetaid=${params.tarjetaid}`,
      {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ConsumosTarjetaHabiente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilTarjeta/ConsumosTarjetaHabiente?tarjetaid=${params.tarjetaid}`,
      {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ActualizarPinTarjeta = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/ActualizarPinTarjeta`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        nuevopin: params.nuevopin,
        pinanterior: params.pinanterior,
        tarjetaid: params.tarjetaid,
        correousuario: params.correousuario,
        usuarioid: params.usuarioid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const SucursalesTarjetaHabiente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilTarjeta/SucursalesTarjetaHabiente?tarjetaid=${params.tarjetaid}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CrearTarjetaHabiente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/CrearTarjetaHabiente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        nombre: params.nombre,
        identificacion: params.identificacion,
        correo: params.correo,
        clave: params.clave,
        clienteid: params.clienteid,
        usuarioid: params.usuarioid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ModificarTarjetaHabiente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/ModificarTarjetaHabiente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        tarjetahabienteid: params.tarjetahabienteid,
        codigo: params.codigo,
        nombre: params.nombre,
        identificacion: params.identificacion,
        correo: params.correo,
        fotoUrl: params.fotoUrl,
        usuarioid: params.usuarioid,
        clienteid: params.clienteid,
        token: params.token
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ActualizarEstadoTarjetaHabiente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/ActualizarEstadoTarjetaHabiente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        tarjetahabienteid: params.tarjetahabienteid,
        status: params.status,
        codigo: params.codigo,
        clienteid: params.clienteid,
        usuarioid: params.usuarioid,
        token: params.token
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CrearGrupo = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/CrearGrupo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        nombre: params.nombre,
        clienteid: params.clienteid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const EliminarGrupo = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/EliminarGrupo?clienteid=${params.clienteid}&areaid=${params.areaid}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ModificarGrupo = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/ModificarGrupo`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        nombre: params.nombre,
        clienteid: params.clienteid,
        areaid: params.areaid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const VerSubgrupos = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilTarjeta/VerSubgrupos?clienteid=${params.clienteid}&areaid=${params.areaid}&subareaid=${params.subareaid}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ActivarTarjeta = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/ActivarTarjeta`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        tarjetaid: params.tarjetaid,
        usuarioid: params.usuarioid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InactivarTarjeta = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilTarjeta/InactivarTarjeta`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        tarjetaid: params.tarjetaid,
        usuarioid: params.usuarioid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
