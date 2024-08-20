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
  producto: string
  productoSub: string
  avatar: string
  categoryId: number
  categorias: { id: number; nombre: string }[]
  iconCategoria: string
  stock: string
  sku: string
  precio: number
  qty: number
  statusId: number
  status: { id: number; nombre: string }[]
  code: string
  empresaid: number
}
