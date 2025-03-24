export type TarjetaHabiente = {
  tarjetahabienteid: number
  nombre: string
  identificacion: string
  correo: string
  status: string
}

export type Ticket = {
  ticketid: string
  secuencia: number
  factura: string
  valor: number
  status: string
  clienteNombre: string
  ordenid: number //
  fecha_emision: string // ISO date string
  fecha_vence: string // ISO date string
  fechaCancelado: string | null // ISO date string
  ncf: string | null
  consumo_fecha: string // ISO date string
  sucursalConsumo: string
  consumo_producto: string | null
  consumo_cantidad: number
  consumo_usuario: string
  terminal: string
  cedula: string | null
  consumidor_fisico: string | null
  clienteid: number
  empresaid: number
  densecuencia: string | null
  ordencapturada: string | null
  referencia: string | null
}

export type Consumos = {
  ncf: string
  fecha: string
  rnc_cliente: string
  valor: number
  nombre_cliente: string
  referencia: string | null
  nombre_tarjeta: number //
  Identificacion: string // ISO date string
  producto: string | null
  tarjetaid: string // ISO date string
  cantidad: number
  monto: string | null // ISO date string
  itbis: string | null
  total: string // ISO date string
  terminal_nombre: string
  operario: string
  grupo: string
  Kilometraje: string | null
  rendimiento: string | null
  status: string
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



export interface TarjetaHabienteCliente {
  tarjetahabienteid: number;
  nombre:            string;
  identificacion:    string;
  correo:            null | string;
  status:            Status;
}


export interface TarjetabienteClienCartd {
  tarjetasActivas:   number;
  tarjetasInactivas: number;
  total:             number;
}


export interface GrupoTarjetaCliente {
  clienteid:  number;
  grupoid:    number;
  subgrupoid: number;
  nombre:     string;
}


  
  export enum Status {
    Act = "ACT",
    Int = "INT"
  }


  export interface SubGrupoTarjetaCliente {
    clienteid:  number;
    grupoid:    number;
    subgrupoid: number;
    nombre:     string;
}
