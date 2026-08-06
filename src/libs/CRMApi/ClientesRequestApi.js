import { CrmApi, MagyNetApi, EmpresaApI } from '../ApiConfi'
import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'

export const GetClientesList = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Clientes/GetClientesList?companyId=${params.companyId}&SellerCode=${params.seller}&Email=${params.emial}&page=${params.page}&rows=${params.rows}`,
      {
        method: 'GET'
      }
    )

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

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

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateClient = async params => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${MagyNetApi}/customers/EditCustomerInNavision`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        ClientCode: params.ClientCode,
        Rnc_cedula: params.BusinessRnc,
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

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateEmpresa = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateEmpresa`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Empresa: {
          empresaid: params.Empresa.EmpresaId,
          rnc: params.Empresa.BusinessRnc,
          nombre: params.Empresa.BusinessName,
          direccion1: params.Empresa.BusinessAdress,
          direccion2: params.Empresa.BusinessState,
          direccion3: params.Empresa.BusinessPhone,
          rncreal: params.Empresa.BusinessRnc,
          pais: params.Empresa.BusinessCountry,
          estado: params.Empresa.BusinessState,
          ciudad: params.Empresa.BusinessCity,
          Telofono: params.Empresa.BusinessPhone,
          email: params.Empresa.BusinessEmail,
          clientCode: params.Empresa.ClientCode,

          reservationType: params.Empresa.ReservationType
        },
        productsSelected: params.ProductsSelected
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    //contactCode: params.Empresa.ContactCode,
    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateProductos = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateProductos`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Empresa: {
          empresaid: params.Empresa.EmpresaId,
          rnc: params.Empresa.BusinessRnc,
          nombre: params.Empresa.BusinessName,
          direccion1: params.Empresa.BusinessAdress,
          direccion2: params.Empresa.BusinessState,
          direccion3: params.Empresa.BusinessPhone,
          rncreal: params.Empresa.BusinessRnc,
          pais: params.Empresa.BusinessCountry,
          estado: params.Empresa.BusinessState,
          ciudad: params.Empresa.BusinessCity,
          Telofono: params.Empresa.BusinessPhone,
          email: params.Empresa.BusinessEmail,
          clientCode: params.Empresa.ClientCode,

          reservationType: params.Empresa.ReservationType
        },
        productsSelected: params.ProductsSelected
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    //contactCode: params.Empresa.ContactCode,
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

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateEmpresaInVentafiel = async params => {
  try {
    let UriParamsString = ''

    if (params.UriParams.length > 0) {
      params.UriParams.forEach((pId, i, a) => {
        i === 0 ? (UriParamsString = '?') : ''
        UriParamsString += `productsSelected=${pId}`
        i !== a.length - 1 ? (UriParamsString += '&') : ''
      })
    }

    const response = await fetch(`${EmpresaApI}/Empresas/CreateEmpresa${UriParamsString}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        rnc: params.bodyParams.BusinessRNC,
        nombre: params.bodyParams.BusinessName,
        direccion1: params.bodyParams.BusinessAdress,
        direccion2: 'N/A',
        direccion3: params.bodyParams.BusinessPhone,
        status: '',
        sucursal: '',
        logo: '',
        rncreal: params.bodyParams.BusinessRNC,
        pais: params.bodyParams.BusinessCountry,
        estado: params.bodyParams.BusinessState,
        ciudad: params.bodyParams.BusinessCity,
        telofono: params.bodyParams.BusinessPhone,
        email: params.bodyParams.BusinessEmail,
        colorWeb: '',
        password: '',
        clientCode: params.bodyParams.clientCode || '',
        contactCode: params.bodyParams.contactCode || '',
        prospectCode: params.bodyParams.prospectCode || '',
        reservationType: params.bodyParams.ReservationType || '',
        Tipo: params.bodyParams.TipoEmpresaMarketplace || ''
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetEmpresaByRnc = async rnc => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/GetEmpresaidByRnc?rnc=${rnc}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateContactoInEmpresaVentafiel = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateEmpresasContacsInfo?empresaid=${params.EmpresaId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Empresa: {
          empresaid: params.EmpresaId
        },
        principal: {
          empresaid: params.EmpresaId,
          nombre: params.ContactName,
          correo: params.ContactEmail,
          telefono: params.ContactPhone,
          direccion: params.ContactAdress,
          ciudad: params.BusinessCity,
          estado: params.BusinessState,
          pais: params.BusinessCountry,
          cargo: '',
          area: '',
          isNew: true
        }
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateContactoInEmpresaVentafiel = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateEmpresasContacsInfo?empresaid=${params.EmpresaId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        Empresa: {
          empresaid: params.EmpresaId
        },
        principal: {
          Id: params.ContactId,
          empresaid: params.EmpresaId,
          nombre: params.ContactName,
          correo: params.ContactEmail,
          telefono: params.ContactPhone,
          direccion: params.ContactAdress,
          ciudad: params.BusinessCity,
          estado: params.BusinessState,
          pais: params.BusinessCountry,
          cargo: '',
          area: '',
          isNew: true
        }
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateAppForm = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/InsertForm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: params.AppName,
        correoElectronicoContacto: params.AppContactEmail,
        paginaWeb: params.AppSite,
        categoria: params.AppCategory,
        politicaPrivacidad: params.AppPrivacyPolicy,
        AppInstagram: params.AppInstagram,
        descripcionBreve: params.AppShortDescription,
        descripcionCompleta: params.AppDescription,
        linkAppStore: params.AppLinkStore,
        empresaid: params.EmpresaId
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateAppForm = async params => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/UpdateForm`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nombre: params.AppName,
        correoElectronicoContacto: params.AppContactEmail,
        paginaWeb: params.AppSite,
        categoria: params.AppCategory,
        politicaPrivacidad: params.AppPrivacyPolicy,
        descripcionBreve: params.AppShortDescription,
        descripcionCompleta: params.AppDescription,
        linkAppStore: params.AppLinkStore,
        empresaid: params.EmpresaId,
        AppInstagram: params.AppInstagram
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAllProducts = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Clientes/GetAllProducts`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetReservationTypes = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Clientes/GetReservationTypes`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAppCategories = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Clientes/GetAppCategories`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCustomerByRnc = async rnc => {
  try {
    const response = await fetch(`https://apicloud.magycorp.com:48028/api/customers/GetCustomerByRnc?rnc=${rnc}`, {
      method: 'GET'
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateMagynetNotification = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Clientes/CreateNotification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        CreatedAt: params.CreatedAt,
        ReceiverID: params.ReceiverID,
        Description: params.Description,
        NotificationFrom: params.NotificationFrom,
        RelatedEntityID: params.RelatedEntityID,
        Type: params.Type,
        IsRead: params.IsRead,
        ReadAt: params.ReadAt,
        DepartmentFor: params.DepartmentFor,
        Motivo: params.Motivo
      })
    })

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

/**
 * Crea la solicitud interna de Mercadeo asociada a una nueva aplicación.
 * Impide registrar solicitudes sin nombre para evitar títulos con `undefined`.
 *
 * @param {{ appName?: string, prospecto?: string, vendedor?: string, creadoPor?: string }} params
 * Datos descriptivos de la aplicación y de las personas relacionadas.
 * @returns {Promise<void>}
 */
export const CrearSolicitudMercadeo = async params => {
  try {
    const appName = typeof params?.appName === 'string' ? params.appName.trim() : ''

    if (!appName) {
      throw new Error('El nombre de la aplicación es requerido para crear la solicitud de mercadeo')
    }

    const token = await getToken()

   
    const { sellerId} = JSON.parse(localStorage.getItem('Values') || '{}')

    const response = await fetch(
      `https://apicloud.magycorp.com:48028/api/InternalServiceRequest/Add?currentUserId=10&CompanySelected=TB`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          Descripcion: `<h3><strong>Generales de la aplicación</strong></h3><p><br></p><p><strong>Nombre de la aplicación:</strong> ${appName}</p><p><strong>Nombre de prospecto:</strong> ${params.prospecto}</p><p><strong>Vendedor:</strong> ${params.vendedor}</p><p><strong>Creador de la aplicación:</strong> ${params.creadoPor}</p><p><br></p>`,
          Tipo: 388,
          Responsable: 0,
          Status: 0,
          Supervisor: 37,
          Valoracion: 0,
          Company: 'TB',
          UserCreator: Number(sellerId),
          from: 'VF',
          Attachment: null,
          DescriptionShort: `${appName} - Creación de aplicación, personalización.`,
          PaymentDate: null,
          DirectionsTI: null,
          DirecctionID: 41,
          DepartmentId: 51
        })
      }
    )

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const CrearSolicitudInnovacionApp = async (params) => {
  try {
    const response = await fetch(
      `https://apicloud.magycorp.com:48028/api/InternalServiceRequest/Add?currentUserId=${params.currentUserId}&CompanySelected=TB`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          Descripcion: `<p>Se debe crear la aplicación de ${params.appName}</p>`,
          Tipo: 392,
          Responsable: 210,
          ResponsableID: 210,
          Status: 1,
          Supervisor: 103,
          Valoracion: 0,
          Company: "TB",
          UserCreator: 210,
          Attachment: null,
          DescriptionShort: `Creación de aplicación - ${params.appName}`,
          PaymentDate: null,
          DirectionsTI: null,
          DirecctionID: 55,
          DepartmentId: null
        })
      }
    )

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const ReasignarSolicitudInnovacion = async (params) => {
  try {
    const response = await fetch(
      `https://apicloud.magycorp.com:48028/api/InternalServiceRequest/SetResponsable?internalRequestId=${params.internalRequestId}&responsableId=210&supervisorId=210&currentUserId=247&CompanySelected=TB`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }
  } catch (error) {
    throw new Error(error)
  }
}

export const ContratoExiste = async clientCode => {
  try {
    const token = await getToken()

    const response = await fetch(
      `https://apicloud.magycorp.com:48028/api/serviceRequests/ContractExists?clientcode=${clientCode}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const CrearSolicitudContabilidad = async params => {
  try {
    const response = await fetch(
      `https://apicloud.magycorp.com:48028/api/InternalServiceRequest/Add?currentUserId=170&CompanySelected=TB`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          Descripcion: `<p><strong>Código del cliente:</strong> ${params.clientCode}</p>`,
          Tipo: 369,
          Responsable: 0,
          Status: 0,
          Supervisor: 37,
          Valoracion: 0,
          Company: 'TB',
          UserCreator: 245,
          Attachment: null,
          DescriptionShort: `Creación de contrato - ${params.clientCode}`,
          PaymentDate: null,
          DirectionsTI: null,
          DirecctionID: 46,
          DepartmentId: 38
        })
      }
    )

    if (!response.ok) {
      throw new Error('Error en la solicitud')
    }
  } catch (error) {
    throw new Error(error)
  }
}
