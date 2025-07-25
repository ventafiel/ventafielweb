export type Eventos = {
  id: number
  titulo: string
  descripcion?: string
  avatarUrl?: string
  categoria: string
  cantidad: number
  fecha_inicio: string | Date
  estado: string
}