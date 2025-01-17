import type { Sucursales } from './Ventas'

export type FacturaType = {
  nombreProductos: string
  codigoProductos: string
  itbis: number
  operarios: string
  idTerminales: string
  nombreTerminales: string
  nombreClientes: string
  rncCliente: string
  idTiposFacturas: number
  nombreTiposFacturas: string
  rncEmpresa: string
  nombreRncEmpresa: string
  monto: number
  id_Forma_de_Pago: number
  nombre_Forma_de_Pago: string
  fecha: Date
  detalle: string
  tiposFacturas?: { tipos: [{ nombre?: string; tipo?: number }] }
  productos?: [{ nombre: ''; itbis: 0; codigo: '' }]
  getOperarios?: [{ usuario?: string }]
  getTerminales?: [{ terminal?: string; nombre?: string }]
  getClientes?: { nombre?: string; rnc?: string }
  sucursales?: [Sucursales]
}
