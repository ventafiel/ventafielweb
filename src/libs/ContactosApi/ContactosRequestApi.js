/* eslint-disable */
'use client'
import { SoporteApI } from '../ApiConfi'

export const GetContacts = async params => {
  try {
    const uri = `${SoporteApI}/Soporte/getsupportcontacts?clientcode=${params.ClienteCode}&companycode=${params.companycode}`
    console.log(uri)
    const response = await fetch(uri, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
