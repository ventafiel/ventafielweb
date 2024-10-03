export type CustomersType = {
  tarjetaid?: string
  status?: string
  pin?: string
  cedula?: string
  balance?: string
  monto_tope?: string
  tipo_monto_tope?: string
  fecha_ultima_recarga?: string
  monto_ultima_recarga?: string
  monto_ultimo_consumo?: string
  nombre?: string
  correo?: string
}

export type CustomersCardType = {
  estadosCard?: {
    activos?: number
    inactivos?: number
    total?: number
    consumoDelAnio?: { total: number; mes: number }[]
    compraDelAnio?: { total: number; mes: number }[]
    totalClientes?: number
  }
}
