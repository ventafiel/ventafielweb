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
  nombre: string
  nombreEmpresa: string
  rnc_empresa: string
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
  numero: string
  fecha: string
  rnc_empresa: string
  nombre_cliente: string
  referencia: string
  tarjetahabiente: string
  identificacion: string
  tarjetaid: string
  producto: string
  balanceAnterior: number
  cantidad: number
  lecturaGps: string
  monto: number
  itbis: number
  total: number
  terminal_nombre: string
  grupo_terminal: string
  operario: string
  grupo: string
  vehiculo: string
  placa: string
  kilometraje: string
  est: string
  zona: string
  status: string
  rendimiento: string
  visible_tarjeta_cero: string
  tarjeta_cero: string
}

//--------------------------------ReporteConsumo------------------------//

export interface EmpresasReporteConsumo {
  empresas: Empresa[]
}

export interface Empresa {
  rnc: string
  nombre: string
}

export interface SucursalEmpresasReporteConsumo {
  sucursal: Sucursales[]
}

export interface Sucursales {
  rnc: string
  nombre: string
}

export interface ClientesDeSucursales {
  clientes: Cliente[]
}

export interface Cliente {
  clienteid: number
  nombre: string
}

export interface OperarioAndTerminales {
  terminales: Terminale[]
  operarios: Operario[]
}

export interface Terminale {
  idTerminal: number
  terminal: null | string
}

export interface GrupoClientes {
  clienteid: number
  grupoid: number
  subgrupoid: number
  nombre: string
}

export interface SubGrupoReporte {
  subgrupo: Subgrupo[]
}

export interface Subgrupo {
  subareaid: number
  nombre: string
}

export interface TarjetabienteCliente {
  tarjetabiente: Tarjetabiente[]
}

export interface Tarjetabiente {
  tarjetahabienteid: number
  nombre: string
}

export interface IConsumoTerminales {
  rnc_empresa: string
  fecha_desde: Date
  fecha_hasta: Date
  terminal: string
  clienteid: number
}

export interface RecargasPagoCards {
  productos: number
  monto: number
}

export interface RecargaPagos {
  nombre?: string
  recargaid: number
  fecha?: string
  monto?: number
  status?: string
  tipo?: string
  concepto?: string
  formapago?: string
  documento?: string
}
