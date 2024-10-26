import { CrmApi, MagyNetApi } from '../ApiConfi'

export const GetClientesList = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Clientes/GetClientesList?companyId=${params.companyId}&SellerCode=${params.seller}&Email=${params.emial}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateClient = async params => {
  try {
    const response = await fetch(`${MagyNetApi}/customers/AddNewCustomerInNavision`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ClientType: params.ClientType,
        Rnc_cedula: params.BusinessRNC,
        NombreDeEmpresa: params.BusinessName,
        Direccion: params.BusinessAdress,
        Pais: params.BusinessCountry,
        Ciudad: params.BusinessCity,
        Estado: params.BusinessState,
        Telefono: params.BusinessPhone,
        Correo: params.BusinessEmail,
        CodigoVendedor: '03',
        CodigoServicioAlCliente: '04',
        CodigoCobros: '20',
        newContacto: {
          nombre: params.ContactName,
          Telefono: params.ContactPhone,
          Correo: params.ContactEmail
        }
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateClient = async params => {
  try {
    const response = await fetch(`${MagyNetApi}/customers/EditCustomerInNavision`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ClientCode: params.ClientCode,
        Rnc_cedula: params.BusinessRNC,
        NombreDeEmpresa: params.BusinessName,
        Direccion: params.BusinessAdress,
        Pais: params.BusinessCountry,
        Ciudad: params.BusinessCity,
        Estado: params.BusinessState,
        Telefono: params.BusinessPhone,
        Correo: params.BusinessEmail,
        CodigoVendedor: '03',
        CodigoServicioAlCliente: '04',
        CodigoCobros: '20',
        newContacto: {
          nombre: params.ContactName,
          Telefono: params.ContactPhone,
          Correo: params.ContactEmail
        }
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const DisableClient = async params => {
  try {
    const response = await fetch(`${MagyNetApi}/customers/DisableCustomerInNavision`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ClientCode: params.ClientCode,
        Blocked: params.Blocked
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
