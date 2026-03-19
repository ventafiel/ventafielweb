
import { Ecommerce } from '../ApiConfi'


export const GetComplaints = async params => {
  try {
    const token = localStorage.getItem('Token');

    let url = `/Ecommerce/Ordenes/GetComplaints`

    url += `?empresaid=${params.empresaid}&pageNumber=${params.pageNumber}&pageSize=${params.pageSize}`

    url += params.sucursalId ? `&sucursalId=${params.sucursalId}` : ''
    url += params.year ? `&year=${params.year}` : ''
    url += params.month ? `&month=${params.month}` : ''
    url += params.motive ? `&motive=${params.motive}` : ''
    url += params.status ? `&status=${params.status}` : ''

    // if (params.status !== undefined && params.status !== null){
    //   url += `?empresaid=${params.empresaId}&status=${params.status}`
    // }
    // else {
    //   url += `?empresaid=${params.empresaId}`
    // }


    const response = await fetch(`${Ecommerce}${url}`, {
      method: 'GET',
      headers: {
           'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      },
    })

     if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetComplaintDetails = async params => {
  try {
    const token = localStorage.getItem('Token');

    let url = `/Ecommerce/Ordenes/GetComplaintDetails`

    url += `?complaintId=${params.complaintId}&empresaid=${params.empresaid}`

    // if (params.status !== undefined && params.status !== null){
    //   url += `?empresaid=${params.empresaId}&status=${params.status}`
    // }
    // else {
    //   url += `?empresaid=${params.empresaId}`
    // }


    const response = await fetch(`${Ecommerce}${url}`, {
      method: 'GET',
      headers: {
           'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      },
    })

     if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetReasonsComplaints = async params => {
  try {
    const token = localStorage.getItem('Token');

    let url = `/Ecommerce/Ordenes/GetReasonsComplaints`


    if (params.status !== undefined && params.status !== null){
      url += `?empresaid=${params.empresaId}&status=${params.status}`
    }
    else {
      url += `?empresaid=${params.empresaId}`
    }


    const response = await fetch(`${Ecommerce}${url}`, {
      method: 'GET',
      headers: {
           'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      },
    })

     if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}


export async function insertReasonsForComplaints(params) {
  try {
     const token = localStorage.getItem('Token');

    let body = {
      EmpresaId: params.empresaId,
      ReasonType: params.motive,
      Description: params.description,
      IsActive: params.status

    }

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/insertReasonsForComplaints`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      console.error("Error:", response);
      throw new Error(`HTTP error! ${response.status}`);
    }

    const result = await response.json();

    console.log(result);

  } catch (error) {
    console.error("Error:", error);
    throw new Error(error)
  }
}

export async function ChangeReasonsForComplaintsStatus(params) {
  try {
     const token = localStorage.getItem('Token');

    let body = {
      Id: params.reasonId,
      EmpresaId: params.empresaId,
      IsActive: params.status
    }

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/ChangeReasonsForComplaintsStatus`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      console.error("Error:", response);
      throw new Error(`HTTP error! ${response.status}`);
    }

    const result = await response.json();

    console.log(result);

  } catch (error) {
    console.error("Error:", error);
    throw new Error(error)
  }
}

// changes the status of a complaint
export async function ChangeComplaintStatus(params) {
  try {
    const token = localStorage.getItem('Token');
    let body = {
      Id: params.complaintId,
      EmpresaId: params.empresaId,
      StatusId: params.statusId
    }

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/ChangeComplaintStatus`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      console.error("Error:", response);
      throw new Error(`HTTP error! ${response.status}`);
    }

    const result = await response.json();

    console.log(result);

    return result;
  } catch (error) {
    console.error("Error:", error);
    throw new Error(error);
  }
}

export async function updateReasonsForComplaints(params) {
  try {
     const token = localStorage.getItem('Token');

    let body = {
      Id: params.reasonId,
      EmpresaId: params.empresaId,
      ReasonType: params.motive,
      Description: params.description,
      IsActive: params.status
    }

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/updateReasonsForComplaints`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      console.error("Error:", response);
      throw new Error(`HTTP error! ${response.status}`);
    }

    const result = await response.json();

    console.log(result);

  } catch (error) {
    console.error("Error:", error);
    throw new Error(error)
  }
}

export async function DeleteReasonsForComplaints(params) {
  try {
     const token = localStorage.getItem('Token');

    let body = {
      Id: params.reasonId,
      EmpresaId: params.empresaId
    }

    const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/DeleteReasonsForComplaints`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      console.error("Error:", response);
      throw new Error(`HTTP error! ${response.status}`);
    }

    const result = await response.json();

    console.log(result);

  } catch (error) {
    console.error("Error:", error);
    throw new Error(error)
  }
}


export const GetSucursalesForComplaints = async () => {
  try {
    const token = localStorage.getItem('Token');

    let url = `/palapizza/Sucursall/all`


    const response = await fetch(`${Ecommerce}${url}`, {
      method: 'GET',
      headers: {
           'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      },
    })

     if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
