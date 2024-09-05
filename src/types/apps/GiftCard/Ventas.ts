export type SalesType = {
  id?: number
  fecha_creacion?: string
  cliente?: string
  monto?: number
  pais?: string
  ciudad?: string
  empresaid?: number
  estatus?: string
  plataforma?: string
  tarjetaid?: string
}

export type SalesCardsType = {
  ventasOfYear?: {
    months: string
    count: number
  }[]
  weekCardCount?: never[]
  ventasOfMonth?: number
  consumoAnual?: number
  ventaInternacional?: number
  ventaNacional?: number
  ventaPromedioCompra?: number
}
