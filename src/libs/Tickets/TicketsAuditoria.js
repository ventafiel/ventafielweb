'use client'

import { AuditoriaTicketsApi } from '../ApiConfi'

export const GetAuditoriaTickets = async params => {
  console.log(params)

  try {
    console.log({ params })

    const response = await fetch(
      `${AuditoriaTicketsApi}/tickets/GetTicketAuditoria?empresaid=${params.empresaid}&fechadesde=${params.fechadesde}&fechahasta=${params.fechahasta}`,
      {
        method: 'GET'
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}
