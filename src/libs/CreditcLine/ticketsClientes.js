//import { lineacredito } from '../ApiConfi'
import { TicketsApi } from '../ApiConfi'

export const GetClientes = async params => {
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
        Tipo: params.Tipo
      })
    })

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}
