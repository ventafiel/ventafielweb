import { lineacredito } from '../ApiConfi'

export const GetConsumosReportes = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/GetConsumosReportes?rnc=${params.rnc}&clienteid=${params.clienteid}&empresaid=${params.empresaid}`,
      {
        method: 'POST',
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

export const GetConsumosGPS = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilProveedor/GetConsumosGPS`, {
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

export const GetConsumosGPSCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilProveedor/GetConsumosGPSCards?rnc_empresa=${params.empresa}`, {
      method: 'POST',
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

//---------------------------
//-----Reporte consumo-----//

///-------Empresa-----//////

export const ReporteGetEmpresasPrepago = async () => {
  //const { usuarioId } = params;
  const { token } = localStorage.getItem('Token')
  const { usuarioid } = JSON.parse(localStorage.getItem('Values') || '{}')

  try {
    const url = `${lineacredito}/perfilProveedor/GetEmpresasPrepago?usuarioId=${encodeURIComponent(usuarioid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    console.error('Error al obtener las empresas prepago:', error)
    throw new Error(`Hubo un problema al obtener las empresas prepago: ${error.message}`)
  }
}

///-------sucursal-----//////

export const GetSucursarEmpresa = async () => {

  const { rnc } = JSON.parse(localStorage.getItem('Values') || '{}')

  try {
    const token = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilProveedor/GetSucursarEmpresa?rnc=${encodeURIComponent(rnc)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    return resp
  } catch (error) {
    //console.error('Error al obtener las sucursales de la empresa:', error);
    throw new Error(`Hubo un problema al obtener las sucursales de la empresa: ${error.message}`)
  }
}

///-------Filtro Cliente de reporte consumo-----//////

export const GetClientesReporteConsumo = async rnc => {
  
  const { usuarioid } = JSON.parse(localStorage.getItem('Values') || '{}')

  try {
    const { token } = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilCliente/GetClientes?usuarioId=${encodeURIComponent(usuarioid)}&rnc=${encodeURIComponent(rnc)}`

    // console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    console.error('Error al obtener los clientes del reporte de consumo:', error)
    throw new Error(`Hubo un problema al obtener los clientes: ${error.message}`)
  }
}

///----------------------------------------------------////

export const GetOperarioAndTerminales = async rnc => {
  

  try {
    const { token } = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilProveedor/GetOperarioAndTerminales?rnc=${encodeURIComponent(rnc)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    return resp
  } catch (error) {
    console.error('Error al obtener los operarios y terminales:', error)
    throw new Error(`Hubo un problema al obtener los operarios y terminales: ${error.message}`)
  }
}

///----------///

export const GetGrupoReporteConsumo = async clienteid => {
  

  try {
    const { token } = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilCliente/ReporteGrupo?clienteid=${encodeURIComponent(clienteid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp)

    return resp
  } catch (error) {
    console.error('Error al obtener el reporte de grupo:', error)
    throw new Error(`Hubo un problema al obtener el reporte de grupo: ${error.message}`)
  }
}

///----------------///

export const GetSubGrupoReporteConsumo = async (clienteid, areaid) => {
  const token = localStorage.getItem('Token');

  try {
    const url = `${lineacredito}/perfilProveedor/ReporteSubgrupoConsumo?clienteid=${encodeURIComponent(clienteid)}&areaid=${encodeURIComponent(areaid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    // console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    console.error('Error al obtener el reporte de subgrupo de consumo:', error)
    throw new Error(`Hubo un problema al obtener el reporte de subgrupo de consumo: ${error.message}`)
  }
}

///----------------///

export const GetReporteTarjetBienteConsumo = async clienteid => {
  const { token } = localStorage.getItem('Token')

  try {
    const url = `${lineacredito}/perfilProveedor/GetReporteTarjetBienteConsumo?clienteid=${encodeURIComponent(clienteid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    console.error('Error al obtener el reporte de tarjeta biente consumo:', error)
    throw new Error(`Hubo un problema al obtener el reporte de tarjeta biente consumo: ${error.message}`)
  }
}

// Recargas y pagos
export const GetRecargasPagos = async params => {
  try {
    const token = localStorage.getItem('Token');

    if (params.tipoRecarga == '0') params.tipoRecarga = null


    const respuesta = await fetch(
      `${lineacredito}/perfilCliente/ReporteRecargasPagos?pageNumber=${params.pageNumber}&pageSize=${params.pageSize}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        },
        body: JSON.stringify({
          empresaid: params.empresaid,
          mes: params.mes,
          year: params.year,
          clienteid: params.clienteid,
          formaPago: params.formaPago,
          tipoRecarga: params.tipoRecarga
        })
      }
    )

    return respuesta.json()
  } catch (error) {
    throw new Error(error)
  }
}


//Reporte Recargas
export const GetReporteRecargas = async (params = {}) => {
  try {
    const token = localStorage.getItem('Token') || ''

    const mapTipo = t => {
      if (t === 'C') return 1
      if (t === 'P') return 2

      return null 
    }

    const body = {
      rows: Number(params.rows ?? 10),
      page: Number(params.page ?? 1),
      month: Number(params.month),
      year: Number(params.year),
      clienteid: Number(params.clienteid),
      usuarioid: Number(params.usuarioid),
      empresaid: params.empresaid ? Number(params.empresaid) : null
    }

    const tipoMapped = mapTipo(params.tipo)

    if (tipoMapped !== null) body.tipo = tipoMapped

    //console.log('ReporteRecargas BODY', body)

    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteRecargas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    })

    if (!respuesta.ok) {
      const text = await respuesta.text()

      console.error('ReporteRecargas ERROR', respuesta.status, text)
      throw new Error(text)
    }

    return await respuesta.json()
  } catch (error) {
    throw error
  }
}

//Filtro Empresa para reporte recargas
export const GetFiltroEmpresaReporteRecargas = async params => {
  try {
    const token = localStorage.getItem('Token')

    const respuesta = await fetch(`${lineacredito}/perfilCliente/FiltroEmpresa?usuarioid=${params.usuarioid}&clienteid=${params.clienteid}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })
    
    return await respuesta.json();
  } catch (error) {
    throw new Error(error);
  }
};

//Filtro Cliente para reporte recargas
export const GetFiltroClienteReporteRecargas = async params => {
  try {
    const token = localStorage.getItem('Token')

    const respuesta = await fetch(`${lineacredito}/perfilCliente/FiltroCliente?usuarioid=${params.usuarioid}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })
    
    return await respuesta.json();
  } catch (error) {
    throw new Error(error);
  }
};

//tarjetaHabienteCliente 


export const GetReporteTarjetBienteCliente= async clienteid => {
  

  try {
    const token = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilCliente/ReporteTarjetaHabiente?clienteid=${encodeURIComponent(clienteid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    
    throw new Error(`Hubo un problema al obtener Tarjetahabiente: ${error.message}`)
  }
}

//tarjetaHabienteCliente saber activos

export const GetReporteTarjetBienteClienteCard= async clienteid => {
  

  try {
    const { token } = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilCliente/ReporteTarjetaHabienteCards?clienteid=${encodeURIComponent(clienteid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    throw new Error(`Hubo un problema al obtener tarjetahabienteCard ${error.message}`)
  }
}



//GrupoClientes 

export const GetReporteGrupoCliente= async clienteid => {
  

  try {
    const token = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilCliente/ReporteGrupo?clienteid=${encodeURIComponent(clienteid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    throw  Error(`Hubo un problema al obtener tarjetahabienteCard ${error.message}`)
  }
}



//SubGrupoCliente

export const GetReporteSubGrupoCliente= async clienteid => {
  

  try {
    const token = localStorage.getItem('Token');

    const url = `${lineacredito}/perfilCliente/ReporteSubgrupo?clienteid=${encodeURIComponent(clienteid)}`

    //console.log('URL de la API:', url);

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw  Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    const resp = await respuesta.json()

    //console.log('Esto es la respuesta: ', resp);

    return resp
  } catch (error) {
    throw  Error(`Hubo un problema al obtener tarjetahabienteCard ${error.message}`)
  }
}

export const GetReporteTarjetasHabientesExport = async params => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${lineacredito}/perfilProveedor/ReporteTarjetasHabientesExport`;
    
    const body = {
      empresaid: params.empresaid,
      rnc_empresa: params.rnc_empresa || ''
    };

    console.log('URL:', url);
    console.log('Parámetros:', body);

    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    return await respuesta.json()
  } catch (error) {
    throw new Error(`Hubo un problema al obtener el reporte de tarjetas habientes: ${error.message}`)
  }
}

export const GetReporteTicketsExport = async params => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${lineacredito}/perfilProveedor/ReporteTicketsExport`;
    
    const body = {
      empresaid: params.empresaid
    };

    console.log('URL:', url);
    console.log('Parámetros:', body);

    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    })

    if (!respuesta.ok) {
      const errorText = await respuesta.text()

      throw new Error(`Error en la respuesta del servidor: ${errorText}`)
    }

    return await respuesta.json()
  } catch (error) {
    throw new Error(`Hubo un problema al obtener el reporte de tickets: ${error.message}`)
  }
}

