export type Clientes = {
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
