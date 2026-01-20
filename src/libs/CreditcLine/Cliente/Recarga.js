import { lineacredito } from '../../ApiConfi'

//Recargas Automaticas
export const GetRecargasAutomaticas = async params => {
  try {
    const { token } = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/ReporteRecargasAutomaticas?clienteid=${params.clienteid}&rows=${params.rows}&page=${params.page}&search=${params.search}`,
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

export const GetRecargasAutomaticasCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/RecargasAutomaticasCards?clienteid=${params.clienteid}`,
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

export const GetRecargaAutomaticaSingle = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteRecargaAutomaticaSingle`, {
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

export const GetTarjetasPorDemanda = async params => {
  try {
    const { token } = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteTarjetasRecargaAutomatica`, {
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

export const CrearRecargaAutomatica = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/crearRecargaAutomatica`, {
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

export const ReporteGrupo = async params => {
  try {
    const { token } = localStorage.getItem('Token')

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteGrupo?clienteid=${params.clienteid}`, {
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

export const ReporteSubGrupo = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/ReporteSubgrupoConsumo?clienteid=${params.clienteid}&areaid=${params.areaid}`,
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

export const EditarRecargaAutomatica = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/EditarRecargaAutomatica`, {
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

export const EliminarRecargaAutomatica = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/EliminarRecargaAutomatica`, {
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

export const ActivarRecargaAutomatica = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ActivarRecargaAutomatica`, {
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

export const InactivarRecargaAutomatica = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/InactivarRecargaAutomatica`, {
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

export const EjecutarRecargaAutomaticaPorDemanda = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/EjecutarRecargaAutomaticaPorDemanda`, {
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

export const CancelarRecargaAutomaticaPorDemanda = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilCliente/CancelarRecargaAutomaticaPorDemanda`, {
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




export const GetObtenerRecargasTarjeta = async (params) => {
  

  try {
   const { token } = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilCliente/ObtenerRecargasTarjeta?clienteID=${params.clienteID}&tarjetaID=${params.tarjetaID}&fechaInicio=${params.fechaInicio}&fechaFin=${params.fechaFin}`
  
    

    
    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

   
    const texto = await respuesta.text()

    if (!texto) {
      return []
    }

    return JSON.parse(texto)
  } catch (error) {
    
    throw error
  }
}
