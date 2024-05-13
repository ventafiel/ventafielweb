'use client'
import { AuthApI } from '../ApiConfi'

export let Values = []

export const AuthLogin = async (params) => {
  try {
    const response = await fetch(`${AuthApI}/Ncfmovil/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json' // Specify JSON content type
      },
      body: JSON.stringify({
        user: params.user,
        password: params.password
      })
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}

export const AuthInfo = async (token) => {
  try {

    await fetch(`${AuthApI}/Ncfmovil/auth/getInfoWeb`, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer '+token,
      }
    })
    .then((response) => {
      Values = response.json()
    })

  }catch(error){

  }
}
