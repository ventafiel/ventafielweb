// Type Imports
export type status = { ID: number; Nombre: string }
export type ProductosTypes2 = {
  id: number
  ID: number
  nombre: string
  descripcion: string
  imageUrl: string
  categoryId: number
  categorias?: number[]
  iconCategoria: string
  stock: string
  sku: string
  precio: number
  quantity: number
  estadoId: number
  usuarioid?: number

  code: string
  unidad_medida: string
  uom?: string | null
  incrementoCantidad?: number | string | null
  empresaid: number
  isEnable: boolean
  puntos: number
  puntosTotal: number
  isSugerido?: boolean | number
  montoRegalo?: number | null

  itbis?: number | null
  etiquetaId?: number | null
  etiqueta?: {
    id: number
    nombre: string
  } | null
  nombreCategoria: string
  nombreEstados: string
  Nombre: string
  imagenUrl: string
  productImages?: ProductImageInfo[]

  purchasePrice: number
  variantCategory: number
  productConfg: productConfg[]
  productConfgFood: productConfgFood[]
  productOdooName?: string
  VariantesCategorias?: any[]
}

export type ProductImageInfo = {
  id: string
  date: string
  productId: string
  imageUrl: string
  empresaid: number
}

export type SucursalStock = {
  empresaid: number
  nombre: string
  cantidad: number
}

export type productConfg = {
  config_id?: number
  product_id?: number
  eneable?: boolean
  color?: string
  colorid?: number
  size?: string
  sizeid?: number
  quantity?: number
  sucursalesStock?: SucursalStock[]
}

export type productConfgFood = {
  config_id?: number
  product_id?: number
  eneable?: boolean
  productOption?: string
  quantity?: number
  priceAdded?: number
  sucursalesStock?: SucursalStock[]
}

export type ProductSizes = {
  size_id: number
  size: string
  eneable: boolean
}

export type ProductColors = {
  color_id: number
  color: string
  eneable: boolean
}
