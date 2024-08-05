export type FacturaType = {
  /* productos: [{nombre?: string, codigo?: string, itbis?: number}]
    getOperarios: [{usuario?: string}]
    getTerminales: [{terminal?: string, nombre?:string} ]
    getClientes: {nombre?: string, rnc?: string} 
    tiposFacturas:{tipos:[{nombre?: string, tipo?: number}] }
    RncEmpresa:{rnc?: string, nombre?: string}
    Monto:number
    Forma_de_Pago: [{nombre?:string, value?:number}]
    Fecha:Date,
    Detalle: string */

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
}
