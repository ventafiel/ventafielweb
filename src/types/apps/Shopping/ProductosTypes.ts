// Type Imports
export type ProductosTypes = {
  producto: string
  productoSub: string
  avatar: string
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
}

export type ProductosTypes2 = {
  id: number
  nombre: string
  descripcion: string
  imagenUrl: string
  categoryId: number
  categorias: { id: number; nombre: string }[]
  iconCategoria: string
  stock: string
  sku: string
  precio: number
  quantity: number
  estadoId: number
  status: { ID: number; Nombre: string }[]
  code: string
  empresaid: number
  itbis: number
  unidad_medida: string
  productoPics: string

  isEnable: boolean
  puntos: number
  puntosTotal: number
  nombreCategoria: string
  nombreEstados: string
}
