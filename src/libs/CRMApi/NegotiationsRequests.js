import { getToken } from '@/libs/ContactosApi/ContactosRequestApi'
import { CrmApi, MagyNetApi } from '../ApiConfi';


export const GetNegotiations = async (params, options = {}) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetNegotiationsList?Year=${params.Year}&SellerId=${params.SellerId}`, {
      method: 'GET',
      signal: options.signal,
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetNewProspectsReport = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${CrmApi}/CRM/Negociaciones/NewProspectsReport?year=${params.year}&sellerid=${params.sellerid}&productid=${params.productid}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
  catch (error) {

    throw error;
  }
}

export const GetNewProspectsReportDetails = async (params) => {
  try {
    const token = localStorage.getItem('Token');

     const response = await fetch(
      `${CrmApi}/CRM/Negociaciones/NewProspectsReportDetails?year=${params.year}&userID=${params.userID}&month=${params.month}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
  catch (error) {
    throw error;
  }
}

export const GetBusinessReport = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${CrmApi}/CRM/Negociaciones/GetBusinessRepor?year=${params.year}&sellerId=${params.sellerId}&productId=${params.productId}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
  catch (error) {

    throw error;
  }
}

export const GetCalls = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(
      `${CrmApi}/CRM/Negociaciones/GetCalls?year=${params.year}&sellerId=${params.sellerId}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
  catch (error) {

    throw error;
  }
}

export const updateNegotiationPhase = async (negotiationObject) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/updateNegotiationPhase`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(negotiationObject)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}



export const GetClientsToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetClientsToSelect`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetProspectsToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetProspectsToSelect`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetContactsToSelect = async (customerCode) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetContactsToSelect?CustomerCode=${customerCode}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetSellersToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetSellersToSelect`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetCustomerServicesToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetCustomerServicesToSelect`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetProductsToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetProductsToSelect`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetDeaslsTypesToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetDeaslsTypesToSelect`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetCurrenciesToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetCurrenciesToSelect`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {

    throw error;
  }
}

export const GetPlansVentafielToSelect = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetPlansVentafiel`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error fetching Ventafiel Plans:', error);
    throw error;
  }
}

export const GetEmployeeBySellerId = async (sellerId) => {
  const token = await getToken();

  try {
    const response = await fetch(`${MagyNetApi}/Employees/GetEmployeeBySellerId?sellerId=${sellerId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error fetching Ventafiel Plans:', error);
    throw error;
  }
}

export const GetUserIDBySeller = async (sellerId) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetUserIDBySeller?SellerId=${sellerId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error fetching Ventafiel Plans:', error);
    throw error;
  }
}


export const AddNewNegotiation = async (negotiationObject) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/AddNewNegotiation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(negotiationObject)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error adding new negotiation:', error);
    throw error;
  }
}

// export const UpdateNegotiation = async ( negotiationObject ) => {
//   try {
//     const token = localStorage.getItem('Token');
//     const response = await fetch(`${CrmApi}/CRM/Negociaciones/UpdateNegotiation`, {
//       method: 'PUT',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify(negotiationObject)
//     });

//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`);
//     }

//     const data = await response.json();

//     return data;
//   }
//   catch (error) {
//     console.error('Error adding new negotiation:', error);
//     throw error;
//   }
// }

export const UpdateNegotiation = async (negotiationObject) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/UpdateNegotiation`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(negotiationObject)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error adding new negotiation:', error);
    throw error;
  }
}


export const getTasksDetailsObjectivesReport = async (parameters) => {

  // Construir los parámetros de la URL
  const queryParams = new URLSearchParams({
    TaskCode: parameters.taskCode,
    ObjectiveId: parameters.objectiveId,
    NegotiationId: parameters.negotiationId,
    ProspectId: parameters.prospectId,
    CustomerCode: parameters.customerCode || '',
    currentUserId: parameters.currentUserId,
    CompanySelected: parameters.companySelected
  });

  const url = `${CrmApi}/CRM/Negociaciones/GetTasksDetailsObjectivesReport?${queryParams}`;

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error fetching tasks details objectives report:', error);
    throw error;
  }
}

export const addTaskGantt = async (taskData, currentUserId = 1370, companySelected = "TB") => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/AddTaskGantt?currentUserId=${currentUserId}&companySelected=${companySelected}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(taskData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    return result;
  } catch (error) {
    console.error('Error adding task:', error);
    throw error;
  }
}

export const getAllEmployees = async (companyID = "TB", estado = "ACT") => {

  const queryParams = new URLSearchParams({
    companyID: companyID,
    estado: estado
  });

  const url = `${CrmApi}/CRM/Negociaciones/GetAllEmployees?${queryParams}`;

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const employees = await response.json();

    return employees;
  } catch (error) {
    console.error('Error fetching employees:', error);
    throw error;
  }
}

export const GetAllEmployeesBySupervisor = async (companyID = "TB", estado = "ACT", supervisorID) => {
  const queryParams = new URLSearchParams({
    companyID,
    estado
  });

  if (supervisorID) queryParams.append('supervisorID', String(supervisorID));

  const url = `${CrmApi}/CRM/Negociaciones/GetAllEmployees?${queryParams}`;

  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    return await response.json();
  } catch (error) {
    console.error('Error fetching employees by supervisor:', error);
    throw error;
  }
}


export const GetSupervisionNegociaciones = async (pageNumber = 1, pageSize = 100, year = 2025, sellerId = 0, openOrClosed, phaseID) => {
  try {
    const token = localStorage.getItem('Token');
    const phaseParam = phaseID !== null && phaseID !== undefined && phaseID !== '' && Number(phaseID) !== 0 ? `&phaseID=${phaseID}` : '';
    const sellerIdParam = Number(sellerId) || 0;
    const yearParam = year === undefined || year === null ? 0 : year;
    const openOrClosedParam = openOrClosed === undefined || openOrClosed === null ? 1 : openOrClosed;
    const url = `${CrmApi}/CRM/Negociaciones/GetSupervisionNegociaciones?pageNumber=${pageNumber}&pageSize=${pageSize}&year=${yearParam}&sellerId=${sellerIdParam}&OpenOrClosed=${openOrClosedParam}${phaseParam}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener negociaciones:', error);
    throw error;
  }
};

export const GetListNegociacionesForReportPerMonthDetail = async (pageNumber = 1, pageSize = 100, year, monthNumber, sellerId, openOrClosed, phaseID) => {
  try {
    const token = localStorage.getItem('Token');
    const phaseParam = phaseID !== null && phaseID !== undefined && phaseID !== '' && Number(phaseID) !== 0 ? `&phaseID=${phaseID}` : '';
    const sellerIdParam = Number(sellerId) || 0;
    const yearParam = year === undefined || year === null ? 0 : year;
    const openOrClosedParam = openOrClosed === undefined || openOrClosed === null ? 1 : openOrClosed;
    const url = `${CrmApi}/CRM/Negociaciones/GetListNegociacionesForReportPerMonthDetail?pageNumber=${pageNumber}&pageSize=${pageSize}&year=${yearParam}&month=${monthNumber}&sellerId=${sellerIdParam}&OpenOrClosed=${openOrClosedParam}${phaseParam}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener negociaciones:', error);
    throw error;
  }
};



export const GetDetallesSupervisionNegociaciones = async (NegociacionNumber, tipo) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/GetDetallesSupervisionNegociaciones?negociacionNumber=${NegociacionNumber}&tipo=${tipo}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    throw error;
  }
};


export const GetNegotiationbyId = async (negociacionId) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/GetNegotiationbyId?negociacionId=${negociacionId} `;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    throw error;
  }
};

export const DisableDeal = async (dealId) => {
  const token = await getToken();

  try {

    const response = await fetch(`${MagyNetApi}/deals/Disable?currentUserId=10&CompanySelected=TB`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',

      },
      body: JSON.stringify({
        dealId: dealId,
        Reason: "Eliminación de negociación desde Ventafiel CRM"
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error disabling deal:', error);
    throw error;
  }
};


export const DisableDealNegociaciones = async (dealId, reason = "Eliminación de negociación desde Ventafiel CRM") => {
  const token = await getToken();

  try {

    const response = await fetch(`${MagyNetApi}/deals/Disable?currentUserId=10&CompanySelected=TB`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',

      },
      body: JSON.stringify({
        dealId: dealId,
        Reason: reason
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error disabling deal:', error);
    throw error;
  }
};

//const response = await fetch(`http://localhost:44308/api/deals/GetDealsPhases`, {

export const GetNegotiationPhases = async () => {
  try {
    const token = await getToken()

    const response = await fetch(`${MagyNetApi}/deals/GetDealsPhases`, {

      method: 'GET',
      headers: {
        'authorization': `Bearer ${token}`

      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;

  } catch (error) {
    console.error('Error getting negotiation phases:', error);
    throw error;
  }
};

export const GetInternalServiceRequestsByDealId = async (negociacionId) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/GetInternalServiceRequestsByDealId?dealId=${negociacionId} `;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    throw error;
  }
};

export const GetDirections = async () => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetDirectionsList`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    throw error;
  }
}

export const GetDepartments = async (DirectionId) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetDepartmentsList?DirectionId=${DirectionId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    throw error;
  }
}

export const GetServiceRequestTypes = async (DirectionId, DepartmentId) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${CrmApi}/CRM/Negociaciones/GetServiceRequestTypesList?DirectionId=${DirectionId}&DepartmentId=${DepartmentId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  }
  catch (error) {
    throw error;
  }
}


export const addNewInternalServiceRequest = async (requestData) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/AddNewInternalRequest`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    return result;
  } catch (error) {
    console.error('Error adding internal request:', error);
    throw error;
  }
}

export const GetProductsFromMagynet = async () => {
  try {
    const token = await localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/GetProductsFromMagynet`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    const data = await response.json();

    return data;
  }
  catch (error) {
    console.error('Error fetching products from Magynet:', error);
    throw error;
  }
}

export const AgendarPresentacion = async (payload) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/AgendarPresentacion`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw await presentationError(response, 'agendar la presentación');
    }

    const result = await response.json();

    if (!Number(result)) throw new Error('El servidor no devolvió la presentación creada.');

    return result;
  } catch (error) {
    console.error('Error agendando presentación:', error);
    throw error;
  }
}

const presentationError = async (response, action) => {
  const detail = (await response.text().catch(() => '')).replace(/^"|"$/g, '')

  return new Error(`No se pudo ${action} (HTTP ${response.status})${detail ? `: ${detail}` : ''}`)
}

/** Estado y resultado guardados de una presentación (ActivityTrackings). Devuelve null si no existe. */
export const GetPresentacionResultado = async (activityTrackingId) => {
  const token = localStorage.getItem('Token');
  const url = `${CrmApi}/CRM/Negociaciones/GetPresentacionResultado?activityTrackingId=${activityTrackingId}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      Authorization: `Bearer ${token.slice(1, -1)}`
    }
  });

  if (!response.ok) {
    throw await presentationError(response, 'cargar la presentación guardada');
  }

  return await response.json();
}

export const ActualizarConclusionPresentacion = async (payload) => {
  try {
    const token = localStorage.getItem('Token');
    const url = `${CrmApi}/CRM/Negociaciones/ActualizarConclusionPresentacion`;

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw await presentationError(response, 'guardar la presentación');
    }

    const result = await response.json();

    if (result === false) throw new Error('El servidor no confirmó el guardado de la presentación.');

    return result;
  } catch (error) {
    console.error('Error actualizando conclusión:', error);
    throw error;
  }
}
