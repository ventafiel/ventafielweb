// Type Imports
export type ReservacionesType = {
  nombre: string
  nombreActivo: string | undefined
  id: number
  articulo: number
  categoria?: string
  activoNombre?: string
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

