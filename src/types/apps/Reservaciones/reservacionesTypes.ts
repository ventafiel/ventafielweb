// Type Imports
export type ReservacionesType = {
  id: number
  articulo: number
  eventId:number
  usuarioId?: number
  sucursalId?: number
  SucursalId?: number
  zonaId?: number
  ZonaId?: number
  startDate: Date
  endDate: Date
  tipoNegocio: number
  duracion: string
  description: string
  isEnable: boolean
  eventType: string
  executed: boolean
  allDay: boolean
  title: string
}

