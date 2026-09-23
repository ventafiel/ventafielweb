export interface PagedResponse<T> {
  items: T[]
  total: number
  pageNumber: number
  pageSize: number
}

export interface DeliveryResumen {
  deliveryId: number
  nombreDelivery: string
  ordenesTotales: number
  completadas: number
  enCurso: number
  otras: number
}

export interface CajeraResumen {
  nombreCajera: string
  completadas: number
  enCurso: number
}

export interface DeliveryOrder {
  ordenId: number
  cliente: string | null
  fecha: string
  statusId: number
  nombreEstado: string
  sucursalId: number | null
  subtotal: number
  total: number
}

export interface ReporteCierreFilters {
  anio?: string
  mes?: string
  dia?: string
  sucursalId?: string
}
