export type EventoTipo = {
  Titulo?: string
  titulo?: string
  nombre?: string
  precio?: number | string
  cantidadDisponible?: number | string
  cantidad?: number | string
}

export type Eventos = {
  id: number
  titulo: string
  descripcion?: string
  avatarUrl?: string
  categoria: string
  cantidad: number
  fecha_Inicio: string | Date
  estado: string
  cantidadDisponible: number
  tipos?: EventoTipo[]
}