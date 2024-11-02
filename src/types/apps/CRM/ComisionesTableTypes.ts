export type ComisionesTableTypes = {
  abril: number
  agosto: number
  diciembre: number
  enero: number
  febrero: number
  julio: number
  junio: number
  marzo: number
  mayo: number
  noviembre: number
  octubre: number
  septiembre: number
  totals: number
  sellerId: string
  sellerName?: string
  year: string
  sellerCode: string
  fotoVendedor: string
}

export type Sale = {
  id: number
  invoice: string
  description: string
  closed: boolean
  sellerId: number
  amount: number
  salesCompanyName: string
  createdBy: number
  createDate: string
  pagadoAmount: number | null
  porcentajePago: number | null
  datePago: string | null
}

export type ComisionesDetalleTableTypes = {
  sellerid: number
  total_sales: number
  total_sales_count: number
  ventas: Sale[]
}

export type filtroSupervisores = {
  supervisorData: {
    usuarioid: number
    nombre: string
    foto: string | undefined
    correo: string
    sellerId: number
    superViserSellerId: number
  }
  sellerIdSupervisados: number[]
}
