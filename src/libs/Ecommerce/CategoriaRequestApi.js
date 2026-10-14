import { Ecommerce } from '../ApiConfi'

export const GetAllCategories = async (params, soloEstaSucursalParam) => {
  try {
    const token = localStorage.getItem('Token');

    let empresaId = params;
    let soloEstaSucursal = false;

    if (soloEstaSucursalParam !== undefined) {
      soloEstaSucursal = Boolean(
        soloEstaSucursalParam === true || soloEstaSucursalParam === 1 || soloEstaSucursalParam === 'true' || soloEstaSucursalParam === '1'
      );
    }

    if (typeof params === 'object' && params !== null) {
      empresaId = params.empresaId ?? params.EmpresaId ?? params.empresaid;
      
      if (params.soloEstaSucursal !== undefined || params.SoloEstaSucursal !== undefined) {
        const val = params.soloEstaSucursal ?? params.SoloEstaSucursal;

        soloEstaSucursal = Boolean(val === true || val === 1 || val === 'true' || val === '1');
      }
    }

    const response = await fetch(
      `${Ecommerce}/Ecommerce/Categorias/GetAllCategoriesWeb?EmpresaId=${empresaId}&SoloEstaSucursal=${soloEstaSucursal}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`,
        },
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAllPrincipalCategories = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Categorias/GetAllPrincipalCategories?EmpresaId=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      },
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCategoriesById = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${Ecommerce}/Ecommerce/Categorias/GetCategoriesById?EmpresaId=${params}&id=${params}`,
      {
        method: 'GET',
        headers: {
           'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      },
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

const handleApiResponse = async (response, defaultErrorMessage) => {
  if (!response.ok) {
    let errorDetail = ''

    try {
      const errorJson = await response.json()

      errorDetail =
        errorJson?.message ||
        errorJson?.error ||
        errorJson?.title ||
        (typeof errorJson === 'string' ? errorJson : JSON.stringify(errorJson))
    } catch {
      try {
        errorDetail = await response.text()
      } catch {
        errorDetail = response.statusText
      }
    }

    throw new Error(errorDetail || defaultErrorMessage)
  }

  let result = null
  const contentType = response.headers.get('content-type')

  if (contentType && contentType.includes('application/json')) {
    try {
      result = await response.json()
    } catch {
      result = null
    }
  } else {
    try {
      const text = await response.text()

      try {
        result = JSON.parse(text)
      } catch {
        result = text
      }
    } catch {
      result = null
    }
  }

  if (result && typeof result === 'object') {
    if (
      result.success === false ||
      result.isSuccess === false ||
      result.status === false ||
      result.status === 'error' ||
      result.from === 'error'
    ) {
      const msg = result.message || result.error || result.msg || defaultErrorMessage

      throw new Error(typeof msg === 'string' ? msg : defaultErrorMessage)
    }

    if (result.error && typeof result.error === 'string' && result.error.toLowerCase().includes('error')) {
      throw new Error(result.error)
    }
  }

  if (typeof result === 'string' && result.toLowerCase().startsWith('error')) {
    throw new Error(result)
  }

  return result
}

export const InsertCategory = async params => {
  let data = {
    empresaId: params.empresaId,
    nombre: params.nombre,
    descripcion: params.descripcion,
    imagenUrl: params.imagenUrl ?? null,
    isEnable: params.isEnable,
    isCategoria_principal: params.isCategoria_principal,
    sucursales: params.sucursales ?? []
  }

  if (params.isCategoria_principal == 0) {
    data = {
      ...data,
      categoria_principal: params.categoria_principal
    }
  }

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Categorias/InsertCategory`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      },
      body: JSON.stringify(data)
    })

    return await handleApiResponse(response, 'No se pudo crear la categoría')
  } catch (error) {
    throw error
  }
}

export const UpdateCategory = async params => {
  let data = {
    id: params.id,
    usuarioid: params.usuarioid,
    empresaId: params.empresaId,
    nombre: params.nombre,
    descripcion: params.descripcion,
    imagenUrl: params.imagenUrl ?? null,
    isEnable: params.isEnable,
    isCategoria_principal: params.isCategoria_principal
  }

  if (params.sucursales !== undefined) {
    data.sucursales = params.sucursales
  }

  if (params.isCategoria_principal == 0) {
    data = {
      ...data,
      categoria_principal: params.categoria_principal
    }
  }

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Categorias/UpdateCategory`, {
      method: 'PUT',

      headers: {
        'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`,
      },
      body: JSON.stringify(data)
    })

    return await handleApiResponse(response, 'No se pudo actualizar la categoría')
  } catch (error) {
    throw error
  }
}

export const DeleteCategory = async params => {
  var Respuesta = {}

  try {
    const token = localStorage.getItem('Token');
    
    await fetch(
      `${Ecommerce}/Ecommerce/Categorias/DeleteCategory?EmpresaId=${params.empresaId}&id=${params.id}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE',

        headers: {
          'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
        }
      }
    )
      .then(async response => {
        if (!response.ok) {
          // Captura del error
          const errorMessage = await response.text() // Obtener el mensaje de error del cuerpo

          throw new Error(`${errorMessage}`)
        }

        return response.json() // Si la solicitud es exitosa
      })
      .then(data => {
        console.log('Recurso eliminado:', data)
        Respuesta = { error: 'Categoria eliminada !', resp: data, from: 'success' }
      })
      .catch(error => {
        console.error('Se produjo un error:', error)

        Respuesta = { error: error.message, from: 'error' }
      })

    return Respuesta
  } catch (error) {
    console.log('error: ', error)
    throw new Error(error)
  }
}
