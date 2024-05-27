export type FacturaType = {
  tipoFactura: string
  numero: string
  fecha: string
  rnc: string
  rnc_cliente: string
  referencia: string | null
  nombre_cliente: string
  tarjetaHabiente: string | null
  identificacion: string | null
  producto: string
  tarjetaid: string
  cantidad: number
  monto: number
  impuesto: number
  total: number
  terminal: string
  operario: string
  grupo: string | null
  kilometraje: string | null
  rendimiento: string | null
  estado: string
  propina: number | null
  fecha_vence: string | null
}
