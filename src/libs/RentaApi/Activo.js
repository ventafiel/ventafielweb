export const CreateActivo = async activoData => {
  try {
    const response = await fetch('/api/Activo/CreateActivo', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(activoData)
    })

    return await response.json()
  } catch (error) {
    console.error(error)
  }
}
