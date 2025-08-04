'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetSucursales = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetSucursal?rncReal=${params.rnc}&status=${params.status}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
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
        latitud:params.latitud,
        longitud:params.longitud
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateSucursal = async params => {
  console.log(params)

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
        latitud:params.latitud,
        longitud:params.longitud
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}



export const ActivarSucursal = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/activarSucursal?sucursalid=${params}`, {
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
    const response = await fetch(`${EmpresaApI}/Empresas/InactivarSucursal?sucursalid=${params}`, {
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
    const response = await fetch(`${EmpresaApI}/Empresas/DeleteSucursal?rnc=${params}`, {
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

export const ModificarUsuarioTerminal = async (params, rnc, foto) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/ModificarUsuarioTerminal`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        rnc: String(rnc),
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
    const response = await fetch(`${EmpresaApI}/Empresas/DeleteUsuarioTerminal?rnc=${rnc}&usuarioId=${params}`, {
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
      `${EmpresaApI}/Empresas/ChangeStatusTerminal?rnc=${rnc}&terminalid=${params}&status=${status}`,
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
