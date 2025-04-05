export type Clientes = {
  actions: string
  ncf: string
  fecha: string
  rnc_cliente: string
  valor: number
  nombre_cliente: string
  referencia: string | null
  nombre_tarjeta: number //
  Identificacion: string // ISO date string
  producto: string | null
  tarjetaid: string // ISO date string
  cantidad: number
  monto: string | null // ISO date string
  itbis: string | null
  total: string // ISO date string
  terminal_nombre: string
  operario: string
  grupo: string
  Kilometraje: string | null
  rendimiento: string | null
  status: string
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
