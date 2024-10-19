export type VentasTableTypes = {
  id?: number
  anualTarget: number
  april: number
  aprilPercentaje: number
  aprilRate: number
  august: number
  augustPercentaje: number
  augustRate: number
  december: number
  decemberPercentaje: number
  decemberRate: number
  february: number
  februaryPercentaje: number
  februaryRate: number
  january: number
  januaryPercentaje: number
  januaryRate: number
  july: number
  julyPercentaje: number
  julyRate: number
  june: number
  junePercentaje: number
  juneRate: number
  march: number
  marchPercentaje: number
  marchRate: number
  may: number
  mayPercentaje: number
  mayRate: number
  montlyTarget: number
  november: number
  novemberPercentaje: number
  novemberRate: number
  october: number
  octoberPercentaje: number
  octoberRate: number
  reached: number
  sellerCode: string
  sellerName: string
  september: number
  septemberPercentaje: number
  septemberRate: number
  totalPercentaje: number
  totales: number
  totaless: number
  totals: number
  year: string
  email: string
  correoVendedor?: string
  fotoVendedor?: string
  nombreSupervisor?: string
  correoSupervisor?: string
  fotoSupervisor?: string
}

export type ItemType = {
  amount: number
  amountFormat: string
  contract: string
  customerName: string
  customerNo: string
  date: string
  goalMonth: number | null
  invoiceNumber: string | null
  montlyTarget: number | null
  qty: number
  sellerCode: string
  sellerName: string
  service: string
  tiempo: string
  tipoContrato: string
  zona: string | null
}

export type DetalleVentaType = {
  currentPage: number
  itemCount: number
  items: ItemType[]
  skip: number
  totalPages: number
}
