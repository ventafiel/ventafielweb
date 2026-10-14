// Type Imports
export type CategoriaTypes = {
  categoria: string
  categoriaDescripcion: string
  empresaId: number
  id: number
  nombre: string
  descripcion: string
  imagenUrl?: string | null
  cantidadProducto: number
  totalGanacias: number
  categoriaPrincipalNombre: string
  isEnable: any
  isCategoria_principal?: number
  categoria_principal?: number
  acciones: string
  subCategoria: subCategoryTypes[]
  sucursales?: any[]
}

export type subCategoryTypes = {
  categoria: string
  categoriaDescripcion: string
  empresaId: number
  id: number
  nombre: string
  descripcion: string
  imagenUrl?: string | null
  cantidadProducto: number
  totalGanacias: number
  categoriaPrincipalNombre: string
  isEnable: any
  isCategoria_principal?: number
  categoria_principal?: number
  acciones: string
}
