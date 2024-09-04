// Type Imports
export type ProductosTypes = {
  producto: string
  productoSub: string

  categoria: string
  iconCategoria: string
  stock: string
  sku: string
  precio: number
  qty: number
  status: string
  code: string
  empresaid: number
  isEnable: boolean
  imagenUrl: string
}

export type ProductosTypes2 = {
  id: number
  ID: number
  nombre: string
  descripcion: string
  imageUrl: string
  categoryId: number
  categorias: { id: number; nombre: string }[]
  iconCategoria: string
  stock: string
  sku: string
  precio: number
  quantity: number
  estadoId: number
  status: { ID: number; nombre: string }[]
  code: string
  unidad_medida: string
  empresaid: number
  isEnable: boolean
  puntos: number
  puntosTotal: number

  itbis: number
  nombreCategoria: string
  nombreEstados: string
  Nombre: string
}
