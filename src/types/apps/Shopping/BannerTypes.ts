export type BannerApi = {
  id: number
  empresaId: number
  productoId: number | null
  sucursalId: number
  notificarApp: boolean
  fechaDesde: string
  fechaHasta: string
  diasActivos: number
  horaInicio: string
  horaFin: string
  titulo?: string
  descripcion: string
  imagenUrl: string

  /** Estado enviado por la API: "Activo" | "Inactivo" | "Programado" */
  estado?: string

  /** @deprecated Usar estado. Se mantiene por compatibilidad. */
  activo?: boolean
  fechaCreacion?: string
  sucursales?: { sucursalid: number; bannerid: number }[]
}

export type BannerStatus = 'Activo' | 'Programado' | 'Inactivo'

export type BannerRow = {
  id: number
  titulo: string
  descripcion: string
  imageUrl: string
  estado: BannerStatus
  programacion: string
  vigencia: string
  raw: BannerApi
}
