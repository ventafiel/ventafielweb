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
  codigoSerial?: string
  referenciaPlaca?: string
  modalidadRenta?: string
  modalidadEstado?: string
  modalidadDeDisponibilidad?: string
  minimoRenta?: number
  categoriaActivoId?: number
  imagenUrl?: string
  imageUrls?: string[]
  montoDeposito?: number
  MontoDeposito?: number
  politicas?: string
  PoliticaRenta?: string
  inStock?: boolean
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
  modalidadDeDisponibilidad?: string
  minimoRenta: number
  MontoDeposito?: number
  PoliticaRenta?: string
  categoriaActivoId: number
  categoriaName: string
  imagen: { id: number; empresaId: number; activoId: number; url: string }
}
