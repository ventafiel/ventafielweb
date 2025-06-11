export interface Categoria {
  id: number
  empresaId: number
  nombre: string
  estado: string
  descripcion: string
  avatar?: string
}

export type Activo = {
  id: number
  numero: string
  nombre: string
  categoria: string
  precio: string
  estado: string
  descripcion: string
  avatar?: string
}