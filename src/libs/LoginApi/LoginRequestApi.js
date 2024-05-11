'use client'
import { AuthApI } from '../ApiConfi'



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

    console.log(token)

    const response = await fetch(`${AuthApI}/Ncfmovil/auth/getInfoWeb`, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer '+token,
      }
    })

    let val = response.json();

    // Values.map((element)=> {
    //   element.clientcode = val.clientcode,
    //   element.clienteId = val.clienteId,
    //   element.companycode = val.companycode,
    //   element.empresaId = val.empresaId,
    //   element.empresaName = val.empresaName,
    //   element.rnc = val.rnc,
    //   element.tipoUsuariO = val.tipoUsuariO
    // })

    return response.json();;

  }catch(error){

  }
}
