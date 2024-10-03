// Type Imports
export type CategoriaTypes = {
  categoria: string
  categoriaDescripcion: string
  empresaId: number
  id: number
  nombre: string
  descripcion: string
  cantidadProducto: number
  totalGanacias: number
  categoriaPrincipalNombre: string
  isEnable: any
  isCategoria_principal?: number
  categoria_principal?: number
  acciones: string
  subCategoria: subCategoryTypes[]
}

export type subCategoryTypes = {
  categoria: string
  categoriaDescripcion: string
  empresaId: number
  id: number
  nombre: string
  descripcion: string
  cantidadProducto: number
  totalGanacias: number
  categoriaPrincipalNombre: string
  isEnable: any
  isCategoria_principal?: number
  categoria_principal?: number
  acciones: string
}
