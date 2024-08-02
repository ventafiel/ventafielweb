import { Ecommerce } from '../ApiConfi'

export const GetAllCategories = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Categorias/GetAllCategories?EmpresaId=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAllPrincipalCategories = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Ecommerce/Categorias/GetAllPrincipalCategories?EmpresaId=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCategoriesById = async params => {
  try {
    const response = await fetch(
      `${Ecommerce}/Ecommerce/Categorias/GetCategoriesById?EmpresaId=${params}&id=${params}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertCategory = async params => {
  let data = {
    empresaId: params.empresaId,
    nombre: params.nombre,
    descripcion: params.descripcion,
    isEnable: params.isEnable,
    isCategoria_principal: params.isCategoria_principal
  }

  if (params.isCategoria_principal == 0) {
    data = {
      ...data,
      categoria_principal: params.categoria_principal
    }
  }

  try {
    await fetch(`${Ecommerce}/Ecommerce/Categorias/InsertCategory`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateCategory = async params => {
  let data = {
    id: params.id,
    empresaId: params.empresaId,
    nombre: params.nombre,
    descripcion: params.descripcion,
    isEnable: params.isEnable,
    isCategoria_principal: params.isCategoria_principal
  }

  if (params.isCategoria_principal == 0) {
    data = {
      ...data,
      categoria_principal: params.categoria_principal
    }
  }

  try {
    await fetch(`${Ecommerce}/Ecommerce/Categorias/UpdateCategory`, {
      method: 'PUT',

      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteCategory = async params => {
  try {
    await fetch(`${Ecommerce}/Ecommerce/Categorias/DeleteCategory?EmpresaId=${params.empresaId}&id=${params.id}`, {
      method: 'DELETE',

      headers: {
        'Content-Type': 'application/json'
      }
    })
  } catch (error) {
    throw new Error(error)
  }
}
