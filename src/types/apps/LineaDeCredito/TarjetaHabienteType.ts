export type TarjetaHabiente = {
  tarjetahabienteid: number
  nombre: string
  identificacion: string
  correo: string
  status: string
}

export type Ticket = {
  ticketid: string
  clienteid: number
  empresaid: number
  secuencia: number
  densecuencia: string | null
  factura: string
  valor: number
  clienteNombre: string
  sucursalConsumo: string
  consumo_fecha: string // ISO date string
  consumo_usuario: string
  consumo_producto: string | null
  consumo_cantidad: number
  fecha_emision: string // ISO date string
  estado: string
  ordenid: number
  ncf: string | null
  terminal: string
  fecha_vence: string // ISO date string
  fechaCancelado: string | null // ISO date string
  ordencapturada: string | null
  referencia: string | null
  cedula: string | null
  consumidor_fisico: string | null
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
