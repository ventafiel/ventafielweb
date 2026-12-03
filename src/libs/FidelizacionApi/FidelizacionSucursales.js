'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetSucursalesApp = async ({ empresaid }) => {
  const query = new URLSearchParams({ empresaid: String(empresaid) })
  const response = await fetch(`${EmpresaApI}/Empresas/GetSucursalesApp?${query}`, {
    method: 'GET',
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  })

  if (!response.ok) {
    throw new Error(`No se pudieron cargar las sucursales: HTTP ${response.status}`)
  }

  return response.json()
}

export const GetSucursales = async params => {
  const response = await fetch(`${EmpresaApI}/Empresas/GetSucursal?rncReal=${params.rnc}&status=${params.status}`, {
    method: 'GET',
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error(`No se pudieron cargar las sucursales: HTTP ${response.status}`)
  }

  return response.json()
}

export const InsertNewSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/InsertNewSucursal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        nombre: params.nombre,
        nuevornc: params.nuevornc,
        CurrencycurrencyCode: params.currencyCode,
        realrnc: params.realrnc,
        direccion1: params.direccion1,
        direccion2: params.direccion2,
        direccion3: params.direccion3,
        pais: params.pais,
        estado: params.estado,
        ciudad: params.ciudad,
        telefono: params.telefono,
        latitud: String(params.latitud ?? '').trim() || null,
        longitud: String(params.longitud ?? '').trim() || null,
        hasSpeedy: Boolean(params.activarSpeedy),
        hasSpeedyPro: Boolean(params.hasSpeedyPro),
        tokenSpeedy: params.tokenSpeedy || '',
        hasPedidoYa: Boolean(params.activarPedidoYa ?? params.hasPedidoYa),

        // El DTO del backend recibe tokenPedidoYa; la columna de BD se llama tokenPedidosYa.
        tokenPedidoYa: params.tokenPedidoYa || '',
        hasPedidoYaProd: Boolean(params.hasPedidoYaProd)
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetBranchByBranchID = async branchId => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${EmpresaApI}/Empresas/GetBranchByBranchID?branchId=${branchId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    const body = await response.json().catch(() => null)

    if (!response.ok) {
      const message = typeof body === 'string' ? body : body?.message || 'No se pudo consultar la sucursal'

      throw new Error(message)
    }

    return body
  } catch (error) {
    if (error instanceof Error) throw error

    throw new Error(error)
  }
}

const getUserSucursal = () => {
  try {
    const raw = localStorage.getItem('Userinfo') || localStorage.getItem('UserInfo')

    if (!raw) return ''

    const info = JSON.parse(raw)

    return info.userSucursal ?? info.UserSucursal ?? ''
  } catch (error) {
    return ''
  }
}

export const UpdateSucursal = async params => {
  const paymentId = Number(params.paymentId)

  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateSucursal`, {
      method: 'put',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: params.nombre,
        sucursalid: params.empresaid,
        direccion1: params.direccion1,
        direccion2: params.direccion2,
        direccion3: params.direccion3,
        pais: params.paisid,
        estado: params.estadoid,
        ciudad: params.ciudadid,
        telefono: params.direccion3,
        latitud: String(params.latitud ?? '').trim() || null,
        longitud: String(params.longitud ?? '').trim() || null,
        hasSpeedy: Boolean(params.activarSpeedy),
        hasSpeedyPro: Boolean(params.hasSpeedyPro),
        tokenSpeedy: params.tokenSpeedy || '',
        hasPedidoYa: Boolean(params.activarPedidoYa ?? params.hasPedidoYa),

        // Usa el mismo nombre del DTO al actualizar el token de una sucursal existente.
        tokenPedidoYa: params.tokenPedidoYa || '',
        hasPedidoYaProd: Boolean(params.hasPedidoYaProd),
        PaymentId: Number.isInteger(paymentId) && paymentId > 0 ? paymentId : undefined,
        userSucursal: getUserSucursal()
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}



export const ActivarSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/activarSucursal?sucursalid=${params.sucursalid}&usuarioid=${params.usuarioid}&empresaid=${params.empresaid}`, {
      method: 'put',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}


export const InactivarSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/InactivarSucursal?sucursalid=${params.sucursalid}&usuarioid=${params.usuarioid}&empresaid=${params.empresaid}`, {
      method: 'put',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/DeleteSucursal?rnc=${params.rnc}&usuarioid=${params.usuarioid}&empresaid=${params.empresaid}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}



export const InsertUsuarioTerminale = async (params, rnc, foto) => {
  console.log(params)

  try {
    const response = await fetch(`${EmpresaApI}/Empresas/InsertUsuarioTerminale`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        rnc: String(rnc),
        usuario: params.usuario,
        turno: params.turno,
        limite: params.limite,
        administrador: params.administrador,
        clave: params.clave,
        cedula: params.cedula,
        foto: foto,
        recarga_celular: Number(params.recarga_celular)
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ModificarUsuarioTerminal = async (params, rnc, foto, usuarioid, empresaid) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/ModificarUsuarioTerminal`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        rnc: String(rnc),
        currentUser: usuarioid,
        empresaid: empresaid,
        usuarioId: params.usuarioId,
        usuario: params.usuario,
        turno: params.turno,
        limite: params.limite,
        administrador: params.administrador,
        clave: params.clave,
        cedula: params.cedula,
        foto: foto,
        recarga_celular: Number(params.recarga_celular)
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteUsuarioTerminal = async (params, rnc) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/DeleteUsuarioTerminal?rnc=${rnc}&usuarioId=${params.usuarioid}&empresaid=${params.empresaid}&currentUser=${params.currentUser}`, {
      method: 'DELETE'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ChangeStatusTerminal = async (rnc, params, status) => {
  try {
    const response = await fetch(
      `${EmpresaApI}/Empresas/ChangeStatusTerminal?rnc=${rnc}&terminalid=${params.terminalid}&status=${status}&usuarioid=${params.usuarioid}&empresaid=${params.empresaid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UltimaSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UltimaSucursal?rncEmpresa=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
