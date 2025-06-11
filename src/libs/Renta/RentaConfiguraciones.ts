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

export interface RentaActivos {
  id: number
  empresaId: number
  nombre: string
  codigoSerial: string
  referenciaPlaca: string
  descripcion: string
  precio: number
  modalidadRenta: string
  minimoRenta: number
  categoriaActivoId: number
  categoriaName: string
  imagen: { id: number; empresaId: number; activoId: number; url: string }
}