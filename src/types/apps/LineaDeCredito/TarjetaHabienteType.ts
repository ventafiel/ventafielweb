export type TarjetaHabiente = {
  tarjetahabienteid: number
  nombre: string
  identificacion: string
  correo: string
  status: string
}

export type Ticket = {
  ticketid: string
  secuencia: number
  factura: string
  valor: number
  estado: string
  clienteNombre: string
  ordenid: number //
  fecha_emision: string // ISO date string
  fecha_vence: string // ISO date string
  fechaCancelado: string | null // ISO date string
  ncf: string | null
  consumo_fecha: string // ISO date string
  sucursalConsumo: string
  consumo_producto: string | null
  consumo_cantidad: number
  consumo_usuario: string
  terminal: string
  cedula: string | null
  consumidor_fisico: string | null
  clienteid: number
  empresaid: number
  densecuencia: string | null
  ordencapturada: string | null
  referencia: string | null
}

export type Consumos = {
  ticketid: string
  secuencia: number
  factura: string
  valor: number
  estado: string
  clienteNombre: string
  ordenid: number //
  fecha_emision: string // ISO date string
  fecha_vence: string // ISO date string
  fechaCancelado: string | null // ISO date string
  ncf: string | null
  consumo_fecha: string // ISO date string
  sucursalConsumo: string
  consumo_producto: string | null
  consumo_cantidad: number
  consumo_usuario: string
  terminal: string
  cedula: string | null
  consumidor_fisico: string | null
  clienteid: number
  empresaid: number
  densecuencia: string | null
  ordencapturada: string | null
  referencia: string | null
}

export interface EstadoDeCuenta {
  fecha: string
  documento?: string
  concepto?: string
  debito?: number
  credito?: number
  tarjeta?: string
  nombre?: string
  placa?: string
  vehiculo?: string
}
