import { CrmApi } from '../ApiConfi'

// const GetMagynetToken = async () => {
//   var userRequest = {
//     username: 'fquezada',
//     password: '@Tennos2022',
//     remember_me: false
//   }

//   try {
//     const uri = 'https://apicloud.magycorp.com:48028/api/Auth/login'

//     const request = await fetch(uri, {
//       method: 'POST',
//       headers: {
//         Accept: 'application/json'
//       },
//       body: userRequest
//     })

//     console.info('mensaje del login', request)

//     if (request.ok) {
//       console.info(await request.json())

//       return 0
//     }
//   } catch (error) {
//     console.info(error)
//   }
// }

export const GetCards = async params => {
  try {
    // const token = GetMagynetToken()

    const response = await fetch(
      // `${MagyNetApi}/ventafiel/CRM/Clientes/cardgeneralCrm?vendorCode=${params.vendorCode}&year=${params.year}`
      `${CrmApi}/CRM/Cards/CardsGeneralesVentaFiel?vendorCode=${params.vendorCode}&year=${params.year}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
