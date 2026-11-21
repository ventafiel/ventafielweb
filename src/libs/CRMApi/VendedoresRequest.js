import { CrmApi } from '../ApiConfi'

export const GetVendedoresList = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetVendedorNCFMovil?SuperViserSellerId=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetVendedorBySellerId = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetVendedorBySellerIdNCFMovil?sellerid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetPermisosVendedor = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetPermisosVendedor?usuarioid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAllSupervisor = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetAllSupervisor`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetFilterVendedorBySupervisorId = async params => {
  // Existing selectors pass an ID; KPI callers pass { sellerId, controller }.
  const sellerId = typeof params === 'object' && params !== null ? params.sellerId : params
  const signal = params?.controller?.signal

  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetFilterVendedorBySupervisorId?SellerId=${sellerId}`, {
      method: 'GET',
      signal
    })

    return await response.json()
  } catch (error) {
    if (signal?.aborted) return

    throw error
  }
}

export const GetVendedoresVF = async () => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetVendedoresVF`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    return await response.json()
  } catch (error) {
    console.error('Error fetching vendedores VF:', error)
    throw error
  }
}

export const InsertVendedor = async params => {
  let data = {
    firstName: params.firstName,
    lastName: params.lastName,
    birthDate: new Date(2000, 8, 1),
    username: params.username,
    password: params.employee.documentNumber,
    email: params.email,
    salesPersonCode: '0',
    supportSellerCode: params.supportSellerCode,
    customerServiceExec_: '',
    paymentAgentExec: '',
    paisid: params.paisid,
    ciudadid: params.ciudadid,
    cantidadVendedores: params.cantidadVendedores,
    puedeCrearVendedor: params.puedeCrearVendedor == false ? 0 : 1,
    employee: {
      accountType: params.employee.accountType,
      address: params.employee.address, // REQUERED
      approaches: params.employee.approaches,
      bankAccount: params.employee.bankAccount,
      bloodType: 0, // REQUERED
      cVtUrl: params.employee.cVtUrl,
      calculatedSalary: params.employee.calculatedSalary,
      civilStatus: 0, // REQUERED
      codEmployeer: params.employee.codEmployeer,
      commentSupervisor: params.employee.commentSupervisor,
      companySelected: 'TB',
      conductUrl: params.employee.conductUrl,
      contractUrl: params.employee.contractUrl,
      createdAt: params.employee.createdAt,
      dateOfBirth: new Date(2000, 8, 1), // REQUERED
      deparmentId: 32, // Requered
      depurateDate: params.employee.depurateDate,
      direcctionID: 41, // REQUERED
      documentNumber: params.employee.documentNumber, // REQUERED
      documentUrl: params.employee.documentUrl,
      email: params.employee.email, // REQUERED
      extension: params.employee.extension,
      fleet: params.employee.fleet,
      formPayment: params.employee.formPayment,
      isContractor: true,
      isForeigner: false, // REQUERED
      lastName: params.employee.lastName, // REQUERED
      lastSalary: params.employee.lastSalary,
      license: params.employee.license,
      mapsUrl: params.employee.mapsUrl,
      medicalAnalysisUrl: params.employee.medicalAnalysisUrl,
      motiveForDeletion: params.employee.motiveForDeletion,
      name: params.employee.name, // REQUERED
      no_Pase: params.employee.no_Pase,
      noteRRHH: params.employee.noteRRHH,
      payrollType: params.employee.payrollType,
      phoneNumber: params.employee.phoneNumber, // REQUERED
      positionID: 37, // Requered
      profession: params.employee.profession,
      qtyChildren: params.employee.qtyChildren,
      requirements: params.employee.requirements,
      salary: params.employee.salary,
      secondLastName: params.employee.secondLastName,
      secondName: params.employee.secondName,
      sex: params.employee.sex, // REQUERED
      cellType: params.employee.cellType,
      startDate: new Date(), // REQUERED
      status: 'ACT', // Requered
      superVisorID: params.employee.superVisorID, // Requered
      turn: '0', // Turno
      imageUrl: params.employee.imageUrl,
      pertainingCompany: 'TB', // Requered
      urlimagen: params.employee.urlimagen
    }
  }
  const body = JSON.stringify(data)

  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/InsertVendedor`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: body
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetEmpleadoByID = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetEmpleadoByID?empleadoid=${params}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const EditVendedor = async params => {
  let data = {
    firstName: params.firstName,
    lastName: params.lastName,
    username: params.username,
    email: params.email,
    salesPersonCode: '0',
    supportSellerCode: String(params.supportSellerCode),
    customerServiceExec_: '',
    paymentAgentExec: '',
    paisid: params.paisid,
    ciudadid: params.ciudadid,
    cantidadVendedores: Number(params.cantidadVendedores),
    puedeCrearVendedor: params.puedeCrearVendedor == false ? 0 : 1,
    employee: {
      accountType: params.employee.accountType,
      address: params.employee.address, // REQUERED
      approaches: params.employee.approaches,
      bankAccount: params.employee.bankAccount,
      bloodType: 0, // REQUERED
      cVtUrl: params.employee.cVtUrl,
      calculatedSalary: params.employee.calculatedSalary,
      civilStatus: 0, // REQUERED
      codEmployeer: params.employee.codEmployeer,
      commentSupervisor: params.employee.commentSupervisor,
      companySelected: 'TB',
      conductUrl: params.employee.conductUrl,
      contractUrl: params.employee.contractUrl,
      createdAt: params.employee.createdAt,
      dateOfBirth: new Date(params.employee.dateOfBirth), // REQUERED
      deparmentId: 32, // Requered
      depurateDate: params.employee.depurateDate,
      direcctionID: 41, // REQUERED
      documentNumber: params.employee.documentNumber, // REQUERED
      documentUrl: params.employee.documentUrl,
      email: params.employee.email, // REQUERED
      extension: params.employee.extension,
      fleet: params.employee.fleet,
      formPayment: params.employee.formPayment,
      isContractor: true,
      isForeigner: false, // REQUERED
      lastName: params.employee.lastName, // REQUERED
      lastSalary: String(params.employee.lastSalary),
      license: params.employee.license,
      mapsUrl: params.employee.mapsUrl,
      medicalAnalysisUrl: params.employee.medicalAnalysisUrl,
      motiveForDeletion: params.employee.motiveForDeletion,
      name: params.employee.name, // REQUERED
      no_Pase: params.employee.no_Pase,
      noteRRHH: params.employee.noteRRHH,
      payrollType: params.employee.payrollType,
      phoneNumber: params.employee.phoneNumber, // REQUERED
      positionID: 37, // Requered
      profession: params.employee.profession,
      qtyChildren: params.employee.qtyChildren,
      requirements: params.employee.requirements,
      salary: params.employee.salary,
      secondLastName: params.employee.secondLastName,
      secondName: params.employee.secondName,
      sex: params.employee.sex, // REQUERED
      startDate: new Date(params.employee.startDate), // REQUERED
      status: 'ACT', // Requered
      superVisorID: params.employee.superVisorID, // Requered
      turn: '0', // Turno
      imageUrl: params.employee.imageUrl,
      pertainingCompany: 'TB', // Requered
      urlimagen: params.employee.urlimagen,
      Id: params.employee.Id,
      UserID: params.employee.UserID
    }
  }

  try {
    await fetch(`${CrmApi}/CRM/Vendedores/EditVendedor?id=${data.employee.Id}&usuarioid=${params.usuarioid}`, {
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

export const DisableVendedor = async params => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/Vendedores/DisableVendedor?id=${params.id}&usuarioid=${params.usuarioid}&currentState=${params.currentState}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      return response.json()
    }
  } catch (error) {
    throw new Error(error)
  }
}

// filtros

export const GetPais = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetPais`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetCiudad = async params => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetCiudad?paisid=${params}`, {
      method: 'GET'
    })

    const text = await response.text()

    return text ? JSON.parse(text) : []
  } catch (error) {
    throw new Error(error)
  }
}

export const GetFilterDirections = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetFilterDirections`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetFilterPosition = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetFilterPosition`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetFilterDeparments = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetFilterDeparments`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetFilterEmployees = async () => {
  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetFilterEmployees`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetKpiVentas = async (params) => {
  const signal = params.controller?.signal

  try {
    const response = await fetch(`${CrmApi}/CRM/Vendedores/GetKpiVentas?cod_vendedor=${params.codigoVendedor}&year=${params.year}`, {
      method: 'GET',
      signal
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    return await response.json()
  }
  catch (error) {
    if (signal?.aborted) return

    throw error
  }
}
