export interface RecargaAutomatica {
  recargaid: number
  clienteid: number
  empresaid: number
  dia: string
  accion: string
  tipo: string
  monto: number
  empresa: string
  status: string
  grupo: string
  subgrupo: string
}

export interface NewRecargaAutomatica {
  recargaid: number
  clienteid: number
  empresaid: number
  dia: number
  accion: string
  tipo: string
  monto: number
  status: number
  grupoid: number
  subgrupoid: number
}

export interface RecargaAutomaticaCards {
  grupos: number
  subgrupos: number
  tarjetas: number
}

export interface Tarjeta {
  tarjetaId: string
}
