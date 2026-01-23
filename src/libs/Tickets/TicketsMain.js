'use client'

import { TicketsApi, lineacredito } from '../ApiConfi'

export const GetTickets = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetTickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketsCount = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetTicketsCount`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketsCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetTicketsCard?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return response.json()
  } catch (err) {
    console.error('Fetch error:', err)
    throw new Error(err.message)
  }
}

export const GetDenominaciones = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetConfigDenominaciones?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
      
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const AddNewDemoninacion = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/AgregarDenominacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        valor: params.valor
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const EliminarDenominacion = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${TicketsApi}/tickets/EliminarDenominacion?empresaid=${params.empresaid}&valor=${params.valor}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketOrden = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetTicketOrden`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketsPorOrden = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${TicketsApi}/tickets/GetTicketsPorOrden?empresaid=${params.empresaid}&ordenid=${params.OrdenID}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ActivarTicket = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/ActivarTicket`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        ticketid: String(params.ticketid),
        usuario: params.usuario
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const InactivarTicket = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/InactivarTicket`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        ticketid: String(params.ticketid),
        usuario: params.usuario
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const AnularTicket = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/AnularTicket`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        ticketid: String(params.ticketid),
        usuario: params.usuario
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ActivarOrden = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/ActivarOrden`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        ordenid: Number(params.ordenid),
        usuario: params.usuario
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const AnularOrden = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/AnularOrden`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        ordenid: params.ordenid,
        usuario: params.usuario
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const InactivarOrden = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/InactivarOrden`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
         Authorization: `Bearer ${token.slice(1, -1)}`

      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        ordenid: params.ordenid,
        usuario: params.usuario
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketOrdenCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetTicketOrdenCards?empresaid=${params.empresaid}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetClientes = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetClientes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetGruposClientes = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetGrupoCliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetTicketsVerificacion = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${TicketsApi}/tickets/GetTicketsVerificacion
      `,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        },
        body: JSON.stringify(params)
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

// export const GetTicketOrden = async params => {
//   try {
//     const response = await fetch(`${TicketsApi}/tickets/GetTicketOrden`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         empresaid: params.empresaId,
//         clienteid: params.clienteid,
//         fechadesde: params.fechadesde,
//         fechahasta: params.fechahasta,
//         buscar: params.buscar,
//         status: params.status
//       })
//     })

//     return response.json()
//   } catch (err) {
//     throw new Error(err)
//   }
// }

export const GetProductos = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetProductos?rnc=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ValidarTickets = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(`${TicketsApi}/tickets/ValidarTickets`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetClientesCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/GetClientesCards?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const DatosPdfGeneracionTickets = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${TicketsApi}/tickets/DatosPdfGeneracionTickets?empresaid=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GenerarTicketsAPi = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const response = await fetch(`${TicketsApi}/tickets/GenerarTickets
      `,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        },
        body: JSON.stringify(params)
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const DisminuirCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/DisminuirCliente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const RecargaCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/RecargaCliente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const AjusteCxc = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/AjusteCxc`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const PagoCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/PagoCliente`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        usuarioid: params.usuarioid,
        clienteid: params.clienteid,
        monto: Number(params.monto),
        tipo: params.tipo,
        concepto: params.concepto,
        formaPago: params.formaPago,
        referencia: params.referencia
      })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const CrearUsuario = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/CrearUsuarioSinoExisteParaCliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const CrearCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/CrearCliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ModificarCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/ModificarCliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const BuscarRazonSocial = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/BuscarRazonSocial?rnc=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const GetClienteSingle = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${lineacredito}/perfilProveedor/GetClienteSingle?empresaid=${params.empresaId}&clienteid=${params.clienteid}`,
      {
        method: 'GET',
        headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ReporteTarjetaHabienteProveedor = async params => {
  try {
    const response = await fetch(
      `${lineacredito}/consumos/ReporteTarjetaHabienteProveedor?clienteid=${params.clienteid}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ReporteTarjetaHabienteProveedorCards = async params => {
  try {
    const response = await fetch(
      `${lineacredito}/consumos/ReporteTarjetaHabienteProveedorCards?clienteid=${params.clienteid}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const AuditoriaCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/consumos/AuditoriaCliente?clienteid=¨${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ReporteTicketDetalleCliente = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/ReporteTicketDetalleCliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({ ...params })
    })

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ReporteTicketDetalleClienteCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${lineacredito}/perfilProveedor/ReporteTicketDetalleClienteCards?clienteid=${params.clienteId}&empresaid=${params.empresaId}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (err) {
    throw new Error(err)
  }
}
