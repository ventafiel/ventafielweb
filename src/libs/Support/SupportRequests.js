import { SoporteApI } from "@/libs/ApiConfi"

export const GetModules = async () => {
  try {
    const response = await fetch(`${SoporteApI}/Soporte/GetModules`, {
      method: 'GET'
    })


    if (!response.ok) {
      const txt = await response.text().catch((err) => err)

      throw new Error(`Error HTTP: ${response.status} - ${response.statusText}${txt ? `: ${txt}` : ''}`)
    }

    return response.json()

  }
  catch (error) {
    throw new Error(error)
  }

}
