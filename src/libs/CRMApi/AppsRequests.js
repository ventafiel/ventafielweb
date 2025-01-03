

import { CrmApi} from '../ApiConfi'

export const GetAppsList = async (params) => {
  try {
    const response = await fetch(
      `${CrmApi}/CRM/AppsInfo/GetAppInfosList?AppStatus=${params.AppStatus}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const PostNewApp = async (params) => {
    console.log('POST new app:', params)

  try {
    const response = await fetch(`${CrmApi}/CRM/AppsInfo/PostAppInfo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        AppName: params.appName,
        ClientName: params.clientName

      })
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
      body: JSON.stringify({params})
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
      console.log("params: " , params)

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
