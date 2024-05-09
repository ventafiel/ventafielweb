'use client'

export const AuthLogin = async () => {
  try {
    const response = await fetch(`http://localhost:5135/api/Ncfmovil/auth/login`, {
      method: 'POST',
      body: {
        user: 'PruebaProveerdor@magycorp.com',
        password: 'tennos'
      }
    })

    return response.json()
  } catch (error) {
    throw new error(error)
  }
}
