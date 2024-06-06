'use client'

export const GetBoletosAutomaticos = async params => {
  try {
    const response = await fetch(`https://localhost:7015/api/sorteos/GetBoletosAutomaticos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        empresaid: params.empresaid,
        fechaIni: params.fechaIni,
        fechaFin: params.fechaFin,
        identif: params.identif,
        status: params.status,
        usuario: params.usuario,
        terminal: params.terminal
      })
    })

    return response.json()
  } catch (error) {
    console.log(error)
  }
}
