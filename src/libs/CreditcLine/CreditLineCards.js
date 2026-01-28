import { lineacredito } from '../ApiConfi'

export const GetCreditLineRechargeCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/ReporteClienteRecargaCards?empresaid=${params.empresaid}&clienteid=${params.clienteid}`,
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

export async function getTarjetasPorClienteID(clienteID) {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilCliente/GetTarjetasPorClienteID?clienteID=${clienteID}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo tarjetas:', error)

    return null
  }
}

// ! Esto trae la data de los cards de perfil cliente en la tabla tarjetas

export async function GetInfoTarjetasParaCards(params) {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${lineacredito}/perfilCliente/GetInfoTarjetasParaCards?clienteID=${params.clienteID}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo tarjetas:', error)

    return null
  }
}

export const ReporteRecarga = async params => {
  try {
      const token = localStorage.getItem('Token');
      
    const respuesta = await fetch(`${lineacredito}/perfilProveedor/ReporteRecargas`, {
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

export const ReporteRecargaGeneral = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilProveedor/ReporteRecargaGeneral`, {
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

export const ReporteRecargaGeneralCards = async empresaid => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilProveedor/ReporteRecargaGeneralCards?empresaid=${empresaid}`, {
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

export const ReporteEstadoDeCuentaClienteDetalle = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(`${lineacredito}/perfilProveedor/ReporteEstadoDeCuentaClienteDetalle`, {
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

//GetCierreResumido

export const ReporteGetCierreTurno = async ({ fecha, empresaid, rnc, }) => {
  const token = localStorage.getItem('Token');
  
  const {usuarioid} = JSON.parse(localStorage.getItem('Values') || '{}')

  if (!token) {
    throw new Error('Token no encontrado en el almacenamiento local.');
  }

  try {
    const url = `${lineacredito}/perfilProveedor/GetCierres?Rnc=${encodeURIComponent(rnc)}&fecha=${encodeURIComponent(fecha)}&usuario=${encodeURIComponent(usuarioid)}&Empresaid=${encodeURIComponent(empresaid)}`;

    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
    });
    

    if (!respuesta.ok) {
      const errorText = await respuesta.text();

      throw new Error(`Error en la respuesta del servidor: ${errorText}`);
    }

    return await respuesta.json();
  } catch (error) {
    console.error('Error al obtener el reporte de cierre de turno:', error);
    throw new Error(`Hubo un problema al obtener el reporte: ${error.message}`);
  }
};


//PostReporteTerminales
export const ReporteConsumoTerminales = async (params) => {
  const token = localStorage.getItem('Token');

  if (!params.rnc_empresa || !params.fecha_desde || !params.fecha_hasta) {
    throw new Error("Faltan parámetros obligatorios");
  }

  try {
    const body = {
      rnc_empresa: params.rnc_empresa,
      fecha_desde: new Date(params.fecha_desde).toISOString(),
      fecha_hasta: new Date(params.fecha_hasta).toISOString(),
    };

    if (params.terminal) body.terminal = params.terminal;
    if (typeof params.clienteid === "number") body.clienteid = params.clienteid;


    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/GetConsumosTerminales`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.slice(1, -1)}`
        },
        body: JSON.stringify(body),
      }
    );

    if (!respuesta.ok) {
      let errorBody;

      try {
        errorBody = await respuesta.json();
      } catch {
        errorBody = await respuesta.text();
      }

      throw new Error(
        `Error en la solicitud: ${respuesta.status} - ${JSON.stringify(errorBody)}`
      );
    }

    const datos = await respuesta.json();


    return datos;
  } catch (error) {
    //console.error("Error en ReporteConsumoTerminales:", error);
    throw new Error(`No se pudo obtener el reporte: ${error.message}`);
  }
};


//PostReporteTerminales

export const ReporteConsumo = async params => {
  

  if (!params.rnc_empresa || !params.fecha_desde || !params.fecha_hasta) {
    throw new Error('Faltan parámetros obligatorios');
  }

  try {
    const token = localStorage.getItem('Token');

    // Construir el body solo con los parámetros que tienen valores
    const body = {
      clienteid: Number(params.clienteid) || null,
      rnc_empresa: params.rnc_empresa,
      fecha_desde: new Date(params.fecha_desde).toISOString(),
      fecha_hasta: new Date(params.fecha_hasta).toISOString()
    };

    // Agregar parámetros opcionales solo si tienen valores
    if (params.rnc_sucursal) body.rnc_sucursal = params.rnc_sucursal;
    if (params.operario) body.operario = params.operario;
    if (params.terminal) body.terminal = params.terminal;
    if (params.producto) body.producto = params.producto;
    if (params.grupoid) body.grupoid = Number(params.grupoid);
    if (params.subgrupoid) body.subgrupoid = Number(params.subgrupoid);
    if (params.tarjetahabienteid) body.tarjetahabienteid = Number(params.tarjetahabienteid);
    if (params.estado) body.estado = Number(params.estado);
    if (params.formaConsumir) body.formaConsumir = params.formaConsumir;
    if (params.tipoconsumo) body.tipoconsumo = params.tipoconsumo;
    if (params.busqueda) body.busqueda = params.busqueda;


    const respuesta = await fetch(`${lineacredito}/perfilCliente/ReporteConsumos?pageNumber=${1}&pageSize=${153}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    });
   
    if (!respuesta.ok) {
      let errorBody;

      try {
        errorBody = await respuesta.json();
      } catch {
        errorBody = await respuesta.text();
      }

      throw new Error(`Error en la solicitud: ${respuesta.status} - ${JSON.stringify(errorBody)}`);
    }

    const datos = await respuesta.json();

    
    return datos;

  } catch (error) {
    console.error('Error en ReporteConsumoTerminales:', error);
    throw new Error(`No se pudo obtener el reporte: ${error.message}`);
  }
};

export const ReporteCalificaciones = async params => {
  try {
    const token = localStorage.getItem('Token');

    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/ReporteDeCalificaciones?rnc_empresa=${params.rnc_empresa}&rnc_sucursal=${params.rnc_sucursal}&search=${params.search}&rows=${params.rows}&page=${params.page}`,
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

export const GetSucursalesByRncReal = async params => {
  try {
    const token = localStorage.getItem('Token');
    
    const respuesta = await fetch(
      `${lineacredito}/perfilProveedor/GetSucursalesByRncReal?rnc_real=${params.rnc_real}`,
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

export async function getResumenConsumo(params) {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/ReporteResumenDeConsumos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo consumos:', error)

    return null
  }
}

export async function getResumenConsumoCards(params) {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${lineacredito}/perfilProveedor/ReporteResumenDeConsumosCards?rncSucursal=${params.RNC}&year=${params.YEAR}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    if (!response.ok) {
      throw new Error(await response.text())
    }

    return await response.json()
  } catch (error) {
    console.error('Error obteniendo cards de consumos:', error)

    return null
  }
}

export const ReporteConsumosDetalleCliente = async params => {
  try {
      const token = localStorage.getItem('Token');

    const response = await fetch(`${lineacredito}/perfilProveedor/ReporteConsumosDetalleCliente`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    return await response.json()
  } catch (err) {
    throw new Error(err)
  }
}

export const ReporteConsumosClientesDetalleCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${lineacredito}/perfilProveedor/ReporteConsumosClientesDetalleCards?clienteid=${params.clienteId}&empresaid=${params.empresaId}`,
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


export const PutCancelarTarjeta = async ({ tarjetaid, usuarioid }) => {

  try {
    const response = await fetch(`${lineacredito}/perfilCliente/CancelarTarjeta`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tarjetaid, usuarioid })
    });

    return await response.json();
  } catch (error) {

    throw new Error(error.message);
  }
};





export const PutActualizarPinTarjeta = async ({ nuevopin, pinanterior, tarjetaid, correousuario }) => {
  try {
    const token = localStorage.getItem("Token");
    const url = `${lineacredito}/perfilTarjeta/ActualizarPinTarjeta`;

    // Validación básica
    if (!token) {
      throw new Error("Token de autorización no encontrado.");
    }

    if (!nuevopin || !pinanterior || !tarjetaid || !correousuario) {
      throw new Error("Faltan campos obligatorios para actualizar el PIN.");
    }


    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        nuevopin,
        pinanterior,
        tarjetaid,
        correousuario
      })
    });

    console.log('Response status:', response.status);

    const text = await response.text();
 

    if (!response.ok) {
      
      let errorMessage = `HTTP ${response.status}`;

      try {

        const errorJson = JSON.parse(text);

        if (errorJson?.message) {
          errorMessage += ` - ${errorJson.message}`;
        }
      } catch (_) {
        errorMessage += ` - ${text}`;
      }

      throw new Error(errorMessage);
    }

 
    if (!text) {
      return { success: true, message: "PIN actualizado correctamente." };
    }

    try {
      return JSON.parse(text);
    } catch {
      throw new Error("La respuesta del servidor no es JSON válido.");
    }

  } catch (error) {

    throw new Error(error.message || "Error al actualizar el PIN de la tarjeta.");
  }
};
