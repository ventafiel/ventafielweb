'use client'

import { Ecommerce } from '../ApiConfi'

export const GetAllCategories = async ({ EmpresaId }) => {
  const response = await fetch(
    `${Ecommerce}/Ecommerce/Categorias/GetAllCategories?${new URLSearchParams({ EmpresaId: String(EmpresaId) })}`,
    {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    }
  )

  if (!response.ok) {
    throw new Error(`No se pudieron cargar las categorias: HTTP ${response.status}`)
  }

  return response.json()
}

export const GetProductsDetailsApp = async ({ empresaid, productoId }, { signal } = {}) => {
  const query = new URLSearchParams({ empresaid: String(empresaid), productoId: String(productoId) })
  const response = await fetch(`${Ecommerce}/Products/GetPrudctsDetailsApp?${query}`, {
    method: 'GET',
    cache: 'no-store',
    headers: { Accept: 'application/json' },
    signal
  })

  if (!response.ok) {
    throw new Error(`No se pudo cargar el detalle: HTTP ${response.status}`)
  }

  return response.json()
}

export const GetProductsApp = async ({ empresaid, categoriaId, sucursalId }) => {
  const query = new URLSearchParams({
    empresaid: String(empresaid),
    categoriaId: String(categoriaId),
    sucursalId: String(sucursalId)
  })

  const response = await fetch(`${Ecommerce}/Products/GetProductsApp?${query}`, {
    method: 'GET',
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  })

  if (!response.ok) {
    throw new Error(`No se pudieron cargar los productos: HTTP ${response.status}`)
  }

  return response.json()
}

export const GetProducts = async params => {
  try {
    const storedToken = localStorage.getItem('Token')
    const token = storedToken?.startsWith('"') ? JSON.parse(storedToken) : storedToken

    const response = await fetch(
      `${Ecommerce}/Products/GetProducts?empresaid=${params.empresaid}&statusId=${params.status}&categoriaId=${params.statusCategoria}&sucursalId=${params.sucursalID ?? 0}`,
      {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      }
    )

    if (!response.ok) {
      throw new Error(`No se pudieron cargar los productos: HTTP ${response.status}`)
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetProductsSizes = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/Get_Products_Configurations_Sizes`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetProductsColors = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/Get_Products_Configurations_Colors`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetEtiquetas = async () => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${Ecommerce}/Products/GetEtiquetas`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error('No se pudieron obtener las etiquetas')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertProducts = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/PostProductos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        categoryId: params.categoryId,
        categorias: params.categorias ?? (params.categoryId ? [params.categoryId] : []),
        categoriasAsociadasIds:
          params.categoriasAsociadasIds ??
          (Array.isArray(params.categorias) && params.categorias.length > 0
            ? params.categorias.join(',')
            : (params.categoryId ? String(params.categoryId) : '')),
        code: params.code,
        empresaid: params.empresaid,
        nombre: params.nombre,
        descripcion: params.descripcion,
        precio: params.precio,
        itbis: params.itbis,
        etiquetaId: params.etiquetaId ?? null,
        quantity: params.quantity,
        sku: params.sku,
        ImagenUrl: params.imagenUrl,
        productoPics: params.productoPics,
        dateCreated: new Date(),
        isEnable: params.isEnable,
        puntos: params.puntos,
        estadoId: params.estadoId,
        PurchasePrice: params.purchasePrice,
        uom: params.uom ?? null,
        incrementoCantidad:
          params.incrementoCantidad !== undefined && params.incrementoCantidad !== null && params.incrementoCantidad !== ''
            ? Number(params.incrementoCantidad)
            : null,

        productImages: params.productImages,
        variantCategory: params.variantCategory,
        productConfg: params.productConfg,
        productConfgFood: params.productConfgFood,
        VariantesCategorias: params.VariantesCategorias
      })
    })

    if (response.ok || response.status === 200) {
      try {
        const text = await response.text();

        try {
          return JSON.parse(text);
        } catch (e) {
          return text || true;
        }
      } catch (err) {
        return true;
      }
    }

    const errText = await response.text();

    throw new Error(errText || 'Error al crear el producto');
  } catch (error) {
    throw new Error(error.message || error)
  }
}

export const InsertImageProductPalaPizza = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Images/insertImage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        empresaId: params.empresaId,
        productId: params.productId,
        imageUrl: params.imageUrl
      })
    });

    if (!response.ok) {
      const errorData = await response.json();

      console.error('Error insertando imagen PalaPizza:', errorData);
      throw new Error('Error insertando imagen PalaPizza');
    }

    return await response.json();
  } catch (error) {
    console.error('Error en InsertImageProductPalaPizza:', error);
    throw error;
  }
}

export const DeleteImageProductPalaPizza = async params => {
  try {
    const response = await fetch(`${Ecommerce}/Images/DeleteImage?productId=${params.productId}&imageId=${params.imageId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    return response.json();

  } catch (error) {
    console.error('Error en DeleteImageProductPalaPizza:', error);
    throw error;
  }

}

export const UpdateProductos = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/PutProductos`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        id: params.id,
        categoryId: params.categoryId,
        categorias: params.categorias ?? (params.categoryId ? [params.categoryId] : []),
        categoriasAsociadasIds:
          params.categoriasAsociadasIds ??
          (Array.isArray(params.categorias) && params.categorias.length > 0
            ? params.categorias.join(',')
            : (params.categoryId ? String(params.categoryId) : '')),
        code: '' + params.code + '',
        empresaid: params.empresaid,
        nombre: params.nombre,
        descripcion: params.descripcion,
        precio: params.precio,
        quantity: params.quantity,
        sku: params.sku,
        itbis: params.itbis,
        etiquetaId: params.etiquetaId ?? null,
        imageUrl: params.imagenUrl,
        dateCreated: new Date(),
        estadoId: params.estadoId,
        purchasePrice: params.purchasePrice,
        isEnable: params.isEnable,
        usuarioid: params.usuarioid,
        uom: params.uom ?? null,
        incrementoCantidad:
          params.incrementoCantidad !== undefined && params.incrementoCantidad !== null && params.incrementoCantidad !== ''
            ? Number(params.incrementoCantidad)
            : null,
        productImages: params.productImages,
        variantCategory: params.variantCategory,
        productConfg: params.productConfg,
        productConfgFood: params.productConfgFood,
        VariantesCategorias: params.VariantesCategorias
      })
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(errorText || 'Error al actualizar el producto');
    }

    return response;
  } catch (error) {
    throw new Error(error.message || error)
  }
}

export const EditIsEnable = async params => {
  try {
    const token = localStorage.getItem('Token');

    await fetch(`${Ecommerce}/Products/EditIsEnable`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        id: params.id,
        categoryId: params.categoryId,
        code: params.code,
        usuarioid: params.usuarioid,
        empresaid: params.empresaid,
        nombre: params.nombre,
        descripcion: params.descripcion,
        precio: params.precio,
        quantity: params.quantity,
        sku: params.sku,
        imageUrl: params.imagenUrl,
        dateCreated: new Date(),
        estadoId: params.estadoId,
        IsEnable: params.IsEnable
      })
    })
  } catch (error) {
    console.error('error al inhabilitar: ', error)
    throw new Error(error)
  }
}

export const DeleteProducts = async params => {
  const { productoID, empresaid, usuarioid } = params

  try {
    const token = localStorage.getItem('Token');

    await fetch(
      `${Ecommerce}/Products/DeleteProducto?productoID=${productoID}&empresaid=${empresaid}&usuarioid=${usuarioid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertVariants = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/InserttVariantsFromProducts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        variantCategory: params.variantCategory,
        produConfigClothes: params.produConfigClothes,
        productConfigFood: params.productConfigFood
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

// Edita una variante existente sin crear una nueva.
// Usa el mismo DTO de InsertVariants, pero el backend debe actualizar por config_id.
export const EditVariants = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/EditVariants`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        // 1 = ropa, 2 = comida. El backend decide que rama editar usando esta categoria.
        variantCategory: params.variantCategory,

        // Variante de ropa: se envia cuando variantCategory es 1.
        produConfigClothes: params.produConfigClothes,

        // Variante de comida: se envia cuando variantCategory es 2.
        productConfigFood: params.productConfigFood
      })
    })

    if (!response.ok) {
      throw new Error('No se pudo editar la variante')
    }

    if (response.status === 204) return true

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteVariants = async params => {
  const token = localStorage.getItem('Token');

  await fetch(
    `${Ecommerce}/Products/DeleteVariantsFromProducts?variantsIds=${params.VariantsId}&variantsCategory=${params.VariantsCategory}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        variantsIds: params
      })
    }
  )
}

export const EditIsSugerido = async params => {
  try {
    const token = localStorage.getItem('Token');

    await fetch(
      `${Ecommerce}/Products/EditIsSugerido?empresaId=${params.empresaid}&productoId=${params.productoId}&isSugerido=${params.isSugerido}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )
  } catch (error) {
    console.error('error al actualizar isSugerido: ', error)
    throw new Error(error)
  }
}

export const InsertRegaloAutomaticoProducto = async params => {
  try {
    const token = localStorage.getItem('Token');

    await fetch(
      `${Ecommerce}/Products/InsertRegaloAutomaticoProducto?productoId=${params.productoId}&montoRegalo=${params.montoRegalo}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )
  } catch (error) {
    console.error('error al insertar regalo automático: ', error)
    throw new Error(error)
  }
}

export const DeleteRegaloAutomaticoProducto = async params => {
  try {
    const token = localStorage.getItem('Token');

    await fetch(
      `${Ecommerce}/Products/DeleteRegaloAutomaticoProducto?productoid=${params.productoid}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )
  } catch (error) {
    console.error('error al eliminar regalo automático: ', error)
    throw new Error(error)
  }
}

export const GetStatusOrder = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetStatusOrder`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetProductsCards = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/GetProductsCards?empresaid=${params}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CrearVariante = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Ecommerce/Variantes/CrearVariante`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresaId: params.empresaId,
        name: params.name,
        selectionType: params.selectionType,
        isRequired: params.isRequired,
        isActive: params.isActive,
        opciones: params.opciones,
        productIds: params.productIds
      })
    })

    if (!response.ok) {
      throw new Error('No se pudo crear la variante')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetVariantesProducto = async productoId => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${Ecommerce}/Products/GetVariantesByProductId?productId=${productoId}&includeInactive=true`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error('No se pudo obtener las variantes del producto')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
