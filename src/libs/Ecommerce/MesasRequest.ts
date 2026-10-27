import { Ecommerce } from '@/libs/ApiConfi'

export const GetMesasBySucursal = async (sucursalId: number): Promise<unknown> => {
  const query = new URLSearchParams({ sucursalid: String(sucursalId) })

  const response = await fetch(`${Ecommerce}/Ecommerce/Ordenes/GetMesasBySucursal?${query.toString()}`, {
    method: 'GET'
  })

  if (!response.ok) {
    throw new Error(`No se pudieron cargar las mesas: ${response.status}`)
  }

  return response.json()
}
