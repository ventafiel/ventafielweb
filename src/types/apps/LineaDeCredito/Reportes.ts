export interface CalificacionServicioType {
  sucursal: string
  rating: string
}
export interface Sucursal {
  nombre: string
  rnc: string
}
export interface EstadoDeCuenta {
  fecha: string
  documento?: string
  concepto?: string
  debito?: number
  credito?: number
  tarjeta?: string
  nombre?: string
  placa?: string
  vehiculo?: string
}

export interface SucursalGPS {
  rncSucursal: string
  sucursal: string
}

export interface Operario {
  operario: string
  operarioId: number
}

export interface Terminal {
  idTerminal: number
  terminal: string
}

export interface ClienteGPS {
  clienteN: string
  clienteId: number
}

export interface Grupo {
  idGrupo: number
  grupo: string
}

export interface Empresas {
  nombreEmpresa: string
  empresaid: number
}

export interface TarjetaHabiente {
  tarjetahabienteid: number
  tarjeta: string
  identificacion: string
  correo: string
  status: string
}

export interface SubGrupo {
  grupoid: number
  subgrupoid: number
  subGrupo: string
}

export interface ConsumoGPS {
  numero: number
  fecha: string
  rnc: string
  nombre: string
  referencia: string
  tarjetahabiente: string
  identificacion: string
  tarjeta: string
  producto: string
  balanceAnterior: number
  cantidadDespachada: number
  lecturaGps: string
  monto: number
  impuesto: number
  total: number
  terminal: string
  operario: string
}
