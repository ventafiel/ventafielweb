export type estadoCuentaType = {
  imageUrl: string
  email: string
  supervisados: number
  salesPersonCode: number
  id: number
  telefono: string | null
  direccion: string | null
  name: string
  nombreSupervisor: string | null
  fotoSupervisor: string | null
  emailSupervisor: string
  description: string
  sellerId: number
  amount: number
  salesCompanyName: string
  createDate: string
  porcentajePago: number
  datePago: string | null
  pagoAmount: number
  commissionAmount: number
  commissionPorcentaje: number
  invoice: string
  closed: boolean
}
