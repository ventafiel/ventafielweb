import { CrmApi } from '../ApiConfi'

export const GetProspectosList = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/GetProspectosList`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        companyCode: params.companyCode,
        pageNumber: params.pageNumber,
        limit: params.limit,
        typePlan: params.typePlan,
        sellerId: params.sellerId,
        supervisorId: params.supervisorId,
        currentUserEmail: params.currentUserEmail,
        supervisorId: params.supervisorId,
        currentUserEmail: params.currentUserEmail,
        search: params.search
      })
    })

    if (!response.ok) {
      throw new Error('Error fetching prospectos list')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message)
  }
}

export const GetProspectosListForReportDetail = async params => {
  try {

    const response = await fetch(`${CrmApi}/CRM/GetProspectosListForReportDetail?`+ new URLSearchParams(params), {
      method: 'GET'

    })

    if (!response.ok) {
      throw new Error('Error fetching prospectos list')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message)
  }
}

export const GetProspectosMarketplace = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/GetProspectosList`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        companyCode: params.companyCode,
        pageNumber: params.pageNumber,
        limit: params.limit,
        typePlan: params.typePlan,
        sellerId: params.sellerId,
        supervisorId: params.supervisorId,
        currentUserEmail: params.currentUserEmail,
        supervisorId: params.supervisorId,
        currentUserEmail: params.currentUserEmail,
        search: params.search
      })
    })

    if (!response.ok) {
      throw new Error('Error fetching prospectos list')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message)
  }
}

export const GetSellers = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetVendedorNCFMovil?SuperViserSellerId=${params}`, {
      method: 'GET'
    })

    if (response.ok) {
      return await response.json()
    } else {
      return []
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const GetVendedorById = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetVendedorById?SellerId=${params}`, {
      method: 'GET'
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const InsertProspecto = async params => {
  let data = {
    companyName: params.companyName,
    address: params.address,
    city: params.city,
    CountryId: params.CountryId,
    CityId: params.CityId,
    firstName: params.firstName,
    middleName: params.middleName,
    surName: params.surName,
    phoneNumber: params.phoneNumber,
    email: params.email,
    vatRegistrationNumber: params.vatRegistrationNumber,
    salesPersonCode: params.sellerId ?? params.salesPersonCode,
    TypePlan: params.TypePlan,
    salesPersonName: params.salesPersonName,
    daily_transactions: params.daily_transactions,
    SucursalesAmount: params.SucursalesAmount,
    tipoMarketplace: params.tipoMarketplace,
    usuarioid: params.usuarioid,
    usuarioNombre: params.usuarioNombre,
    usuarioCorreo: params.usuarioCorreo,
    usuarioFoto: params.usuarioFoto,
    latitud: params.latitud,
    longitud: params.longitud
  }

  try {
    const res = await fetch(`${CrmApi}/CRM/InsertProspecto`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })

    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const EditProspecto = async params => {
 /* let data = {
    id: params.id,
    companyName: params.companyName,
    address: params.address,
    city: params.city,
    firstName: params.firstName,
    middleName: params.middleName,
    surName: params.surName,
    phoneNumber: params.phoneNumber,
    email: params.email,
    vatRegistrationNumber: params.vatRegistrationNumber,
    salesPersonCode: params.salesPersonCode,
    salesPersonName: params.salesPersonName,
    contactCode: params.contactCode,
    sellerId: params.sellerId,
    companyId: params.companyId,
    TypePlan: params.typePlan,
    type: params.type,
    daily_transactions: params.daily_transactions,
    SucursalesAmount: params.SucursalesAmount,
    tipoMarketplace: params.tipoMarketplace,
    CountryId: params.CountryId,
    CityId: params.CityId,
    PictureDirectory: params.prospectPhoto
  }*/

  try {
    await fetch(
      `${CrmApi}/CRM/EditProspecto?Id=${params.id}&SalesPersonCode=${params.salesPersonCode}&ContactCode=${params.contactCode}&FromIn=VF`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(params)
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteProspecto = async params => {
  try {
    await fetch(`${CrmApi}/CRM/DeleteProspecto?Id=${params}`, {
      method: 'POST'
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAllSupervisor = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetAllSupervisor`, {
      method: 'GET'
    })

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}

// export const GetProspectsCards = async params => {
export const GetProspectsCards = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/GetProspectsCards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        companyCode: params.companyCode,
        TypePlan: params.typePlan,
        sellerId: params.sellerId
      })
    })

    if (!response.ok) {
      const errorDetails = await response.json()

      throw new Error(
        `Error fetching prospectos list: ${errorDetails.message || 'Unknown error'} (status: ${response.status})`
      )
    }

    return await response.json()
  } catch (error) {
    console.error('Error en GetProspectsCards:', error.message)
    throw new Error(error.message)
  }
}

export const PropecsCardsSup = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/GetProspectsCardsSup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        companyCode: params.companyCode,
        TypePlan: params.typePlan,
        sellerId: params.sellerId,
        IsSupervisor: params.IsSupervisor
      })
    })

    if (!response.ok) {
      const errorDetails = await response.json()

      throw new Error(
        `Error fetching prospectos list: ${errorDetails.message || 'Unknown error'} (status: ${response.status})`
      )
    }

    return await response.json()
  } catch (error) {
    console.error('Error en GetProspectsCards:', error.message)
    throw new Error(error.message)
  }
}

export const GetCommisionUsingProspect = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Vendedores/GetCommisionUsingProspect?VendorCode=${params.VendorCode}&VendorCodeTo=${params.VendorCodeTo}&IsSupervisor=${params.IsSupervisor ? params.IsSupervisor : false}`,
      {
        method: 'GET'
      }
    )

    return await response.json()
  } catch (error) {
    throw new Error(error)
  }
}
