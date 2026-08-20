import { CrmApi, MagyNetApi } from '../ApiConfi'

export const GetAppsList = async params => {
  try {
    let url = `${CrmApi}/CRM/AppsInfo/GetAppInfosList?AppStatus=${params.AppStatus}`

    //url += `&creatorId=${params.CreatorId}`

    url += `&sellerId=${params.CreatorId}`

    url += `&responsibleId=${params.ResponsibleId}`

    url += `&AllMonths=${params.AllMonths}`

    if (params.MonthAndYear !== null) {
      url += `&MonthAndYear=${encodeURIComponent(params.MonthAndYear)}`
    }

    const response = await fetch(url, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}


export const GetSeleccionarTienda = async () => {
  try {
    let url = `${CrmApi}/CRM/AppsInfo/GetSeleccionarTienda`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAppsInfoMarketplace = async params => {
  try {
    let url = `${CrmApi}/CRM/AppsInfo/GetAppsInfoMarketplace?AppStatus=${params.AppStatus}`

    //url += `&creatorId=${params.CreatorId}`

    url += `&sellerId=${params.CreatorId}`

    url += `&responsibleId=${params.ResponsibleId}`

    url += `&AllMonths=${params.AllMonths}`

    if (params.MonthAndYear !== null) {
      url += `&MonthAndYear=${encodeURIComponent(params.MonthAndYear)}`
    }

    const response = await fetch(url, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}



export const GetAppInfoByProspect = async params => {
  try {
    let url = `${CrmApi}/CRM/AppsInfo/GetAppInfoByProspect?ProspectCode=${params.ProspectCode}`

    const response = await fetch(url, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const PostNewApp = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/PostAppInfo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw new Error('Network response was not ok')
    }

    return await response.json()
  } catch (error) {
    console.error(error)
    throw error
  }
}

export const UpdateAppInfo = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/UpdateAppInfo`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw await response.json()
    }

    return await response.json()
  } catch (error) {
    console.error(error)
    throw error
  }
}

export const DisableAppInfo = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/DisableAppInfo`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw await response.json()
    }

    return await response.json()
  } catch (error) {
    console.error(error)
    throw error
  }
}

export const NextStatusApp = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/NextStatusApp`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw await response.json()
    }

    return await response.json()
  } catch (error) {
    console.error(error)
    throw error
  }
}

export const AddOrUpdateAppDetail = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/AddOrUpdateAppDetail`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw await response.json()
    }

    return await response.json()
  } catch (error) {
    console.error(error)
    throw error
  }
}

export const UploadAppFile = async file => {
  try {
    const formData = new FormData()

    formData.append('file', file)

    const response = await fetch(`${MagyNetApi}/gallery/uploadanyFile`, {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      throw await response.json()
    }

    return await response.json()
  } catch (e) {
    console.error(e)
    throw e
  }
}

export const GetAppsDetailedInfoById = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/AppsInfo/GetAppsDetailedInfoById?AppId=${params.AppId}&Store_From=${params.StoreFrom}`,
      {
        method: 'GET'
      }
    )

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAppStatusHistoryList = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/GetAppStatusHistory?AppId=${params.AppId}`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAppStoresCategories = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/GetAppStoresCategories`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAppInformation = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Clientes/GetAppInformation?empresaid=${params.empresaid}`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAppStatusStatistics = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/GetAppStatusStatistics`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const AddEmpresaTienda = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/AddEmpresaTienda`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        EmpresaIdMarketplace: params.EmpresaIdMarketplace,
        Cliente_tiendaID: params.Cliente_tiendaID,
        photoNegocio: params.photoNegocio,
        Nombre: params.Nombre
      })
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetEmpresasTiendaByMarketplace = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/GetEmpresasTiendaByMarketplace?empresaIdMarketplace=${params.empresaIdMarketplace}`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetMarketplacesByTienda = async params => {
  try {
    const tiendaId = Number(params.tiendaId)

    if (!tiendaId || tiendaId <= 0) {
      throw new Error('tiendaId debe ser mayor a 0')
    }

    const marketplaces = await GetAppsInfoMarketplace({
      AppStatus: params.AppStatus ?? 10,
      MonthAndYear: params.MonthAndYear ?? null,
      CreatorId: params.CreatorId ?? 0,
      ResponsibleId: params.ResponsibleId ?? 0,
      AllMonths: params.AllMonths ?? true
    })

    if (!Array.isArray(marketplaces)) return []

    const marketplacesWithStores = await Promise.all(
      marketplaces.map(async marketplace => {
        const marketplaceId = Number(marketplace.empresaid ?? marketplace.empresaId ?? marketplace.id)

        if (!marketplaceId || marketplaceId <= 0) return null

        try {
          const tiendas = await GetEmpresasTiendaByMarketplace({ empresaIdMarketplace: marketplaceId })
          
          const isRelated = Array.isArray(tiendas) && tiendas.some(tienda => {
            const relatedTiendaId = Number(tienda.cliente_tiendaID ?? tienda.empresaid ?? tienda.empresaId ?? tienda.id)

            return relatedTiendaId === tiendaId && tienda.activo !== false
          })

          return isRelated ? marketplace : null
        } catch {
          return null
        }
      })
    )

    return marketplacesWithStores.filter(Boolean)
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateEmpresaTienda = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/UpdateEmpresaTienda?id=${params.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        EmpresaIdMarketplace: params.EmpresaIdMarketplace,
        Cliente_tiendaID: params.Cliente_tiendaID,
        Nombre: params.Nombre,
        photoNegocio: params.photoNegocio
      })
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ToggleEmpresaTiendaStatus = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/ToggleEmpresaTiendaStatus?id=${params.id}&activo=${params.activo}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateAppPhoto = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/UpdateAppPhoto?id=${params.id}&photoDto=${encodeURIComponent(params.photoApp)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw await response.json()
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRenglonesTiendas = async empresaid => {
  try {
    if (!empresaid || empresaid <= 0) {
      throw new Error('empresaid debe ser mayor a 0')
    }

    const response = await fetch(`${CrmApi}/CRM/AppsInfo/GetRenglonesTiendas?empresaid=${empresaid}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const error = await response.json()

      throw new Error(error.message || 'Error al obtener renglones de tiendas')
    }

    return response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al obtener renglones de tiendas')
  }
}

export const ToggleRenglonTiendaStatus = async params => {
  try {
    if (!params.renglonId || params.renglonId <= 0) {
      throw new Error('renglonId debe ser mayor a 0')
    }

    if (typeof params.activo !== 'boolean') {
      throw new Error('activo debe ser un valor booleano')
    }

    const response = await fetch(
      `${CrmApi}/CRM/AppsInfo/ToggleRenglonTiendaStatus?renglonId=${params.renglonId}&activo=${params.activo}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      const error = await response.json()

      throw new Error(error.message || error || 'Error al cambiar el estado del renglón')
    }

    return response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al cambiar el estado del renglón')
  }
}

export const InsertRenglonesEmpresaTienda = async params => {
  try {

    const response = await fetch(`${CrmApi}/CRM/AppsInfo/InsertRenglonesEmpresaTienda`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        renglones: params.renglonId,
        cliente_tiendaID: params.cliente_tiendaID
      })
    })

    if (!response.ok) {
      const error = await response.json()

      throw new Error(error.message || 'Error al insertar renglones en empresa tienda')
    }

    return response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al insertar renglones en empresa tienda')
  }
}

export const CreateRenglonTienda = async params => {
  try {
    if (!params.empresaid || params.empresaid <= 0) {
      throw new Error('empresaid debe ser mayor a 0')
    }

    if (!params.NombreRenglon || params.NombreRenglon.trim() === '') {
      throw new Error('NombreRenglon es requerido')
    }

    const iconoUrl = params.iconoUrl || null
    const iconoTipo = params.iconoTipo || null

    if ((iconoUrl === null) !== (iconoTipo === null)) {
      throw new Error('iconoUrl e iconoTipo deben enviarse juntos')
    }

    const response = await fetch(`${CrmApi}/CRM/AppsInfo/CreateRenglonTienda`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        NombreRenglon: params.NombreRenglon.trim(),
        iconoUrl,
        iconoTipo
      })
    })

    if (!response.ok) {
      const error = await response.json()

      throw new Error(error.message || 'Error al crear renglón de tienda')
    }

    return response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al crear renglón de tienda')
  }
}

export const DeleteEmpresaTienda = async id => {
  try {
    if (!id || id <= 0) {
      throw new Error('ID debe ser mayor a 0')
    }

    const response = await fetch(`${CrmApi}/CRM/AppsInfo/DeleteEmpresaTienda?id=${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const error = await response.json()

      throw new Error(error.message || 'Error al eliminar empresa tienda')
    }

    return response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al eliminar empresa tienda')
  }
}

export const UpdateRenglonTienda = async params => {
  try {
    if (!params.renglonId || params.renglonId <= 0) {
      throw new Error('renglonId debe ser mayor a 0')
    }

    if (!params.empresaid || params.empresaid <= 0) {
      throw new Error('empresaid debe ser mayor a 0')
    }

    if (!params.nombreRenglon || params.nombreRenglon.trim() === '') {
      throw new Error('nombreRenglon es requerido')
    }

    const iconoUrl = params.iconoUrl || null
    const iconoTipo = params.iconoTipo || null

    if ((iconoUrl === null) !== (iconoTipo === null)) {
      throw new Error('iconoUrl e iconoTipo deben enviarse juntos')
    }

    const response = await fetch(`${CrmApi}/CRM/AppsInfo/UpdateRenglonTienda?renglonId=${params.renglonId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        nombreRenglon: params.nombreRenglon.trim(),
        iconoUrl,
        iconoTipo
      })
    })

    if (!response.ok) {
      const error = await response.json()

      throw new Error(error.message || 'Error al actualizar renglón de tienda')
    }

    return response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al actualizar renglón de tienda')
  }
}

export const DeleteRenglonTienda = async renglonId => {
  try {
    if (!renglonId || renglonId <= 0) {
      throw new Error('renglonId debe ser mayor a 0')
    }

    const response = await fetch(`${CrmApi}/CRM/AppsInfo/DeleteRenglonTienda?renglonId=${renglonId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const error = await response.json()

      throw new Error(error.message || 'Error al eliminar renglón de tienda')
    }

    return response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al eliminar renglón de tienda')
  }
}
