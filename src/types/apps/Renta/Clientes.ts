export type Clientes = {
  cantidadCompras: number
  montoComprado: number
  nombre: string
  ultimaFecha: string
}

export type OrdenRenta = {
  actions: string
  activoId: number
  clienteId: number
  descuento: number
  desde: string // ISO date
  empresaId: number
  factura: string
  fecha: string // ISO date
  hasta: string // ISO date
  id: number
  monto: number
  notes: string
  status: string
}
