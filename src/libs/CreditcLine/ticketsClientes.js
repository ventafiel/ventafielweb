//import { lineacredito } from '../ApiConfi'
import { lineacredito, TicketsApi } from '../ApiConfi'

export const GetClientesLc = async params => {
  try {
    if (params.Tipo == '0') params.Tipo = null

    const respuesta = await fetch(`${TicketsApi}/tickets/GetClientes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        empresaid: params.empresaid,
        clienteid: params.clienteid,
        estado: params.estado == 'todos' ? null : params.estado,
        fechaCreacion: params.fechaCreacion,
        usuarioid: params.usuarioid,
        rows: params.rows,
        page: params.page,
        cxcFilter: params.cxcFilter,
        fechaCorteCxc: params.fechaCorteCxc,
        Tipo: params.Tipo == 'todos' ? null : params.Tipo,
        search: params.search
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetSingleCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/GetClienteSingle?empresaid=${params.empresaId}&clienteid=${params.clienteId}`,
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

export const getTarjetaHabienteCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/ReporteTarjetaHabienteProveedorCards?clienteid=${params.clienteId}`,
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

export const GetTarjetaHabiente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/ReporteTarjetaHabienteProveedor?clienteid=${params.clienteId}&rows=${params.rows}&page=${params.page}&status=${params.status}&search=${params.search}`,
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

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ActivarTarjetaHabiente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        clienteid: params.clienteid,
        usuarioid: params.usuarioid,
        tarjetahabienteid: params.tarjetahabienteid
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

    const respuesta = await fetch(`${lineacredito}/perfilCliente/InactivarTarjetaHabiente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        clienteid: params.clienteid,
        usuarioid: params.usuarioid,
        tarjetahabienteid: params.tarjetahabienteid
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
