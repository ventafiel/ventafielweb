export type Eventos = {
  id: number
  title: string
  subtitle?: string
  avatarUrl?: string
  type: string
  availableSlots: number
  startDate: string | Date
  status: string
}