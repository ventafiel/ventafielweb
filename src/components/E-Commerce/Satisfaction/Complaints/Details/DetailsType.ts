import type { Complaint } from '../ComplaintsTypes';


export type ComplaintsDetail = Complaint & {
  telefono: string
  empresa: string
  sucursalId: number
  fecha: Date
  subtotal: number
  total: number
  productos: Producto[]
}

// interface Usuario {
//   Nombre: string,
//   Correo: string,
//   Telefono: string
// }

// interface Order {
//   ID: number
//   Fecha: Date
//   Sucursal: Empresa
//   OrderDetail: OrderDetail
// }

// interface Empresa {
//   nombre: string
// }

// interface OrderDetail {
//   QTY: number,
//   Producto: Producto[]
//   Total: number
// }

interface Producto {
  qty: number
  producto: string
  monto: number
  precio: number
}
