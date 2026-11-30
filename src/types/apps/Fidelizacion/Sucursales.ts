export type SucursalesTypes = {
  Customer: string
  nombre: string
  rnc: string
  country: string
  CustomerID: number
  Country: string
  Orders: number
  Monto: number

  Estado: string
  ciudad: string
  bandera: string
  pais: string
  direccion1: string
  direccion2: string
  direccion3: string
  paisid: string
  ciudadid: string
  estado2: string
  estadoid: string
  longitud?: string
  latitud?: string
  activarSpeedy?: boolean
  hasSpeedyPro?: boolean
  tokenSpeedy?: string
  activarPedidoYa?: boolean
  hasPedidoYaProd?: boolean
  tokenPedidoYa?: string
  companyId?: number | string
  paymentId?: number | string | null
  branchId?: number
  branchid?: number
  sucursalid?: number
  status: string
  empresaid: number
}

export type SucursalesCompanyTypes = {
  Nombre: string
  IdSucursal: number
  Pais: string
  Estado: string
  Ciudad: string
  Direccion: string
  Telefono: string
  CorreoElectronico: string
}
