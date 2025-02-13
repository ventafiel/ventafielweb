export type Cliente = {
  clienteid: number
  clienteRnc: string
  nombreCliente: string
  referencia: string | null
  grupo: string | null
  tipo: string | null
  status: string
  limite_credito: number
  balance_credito: number
  balance_prepago: number
  balance: number
  fecha_limite: string | null
  termino: string
  balance_cxc: number
  balance_tarjetas: number
  disponible_distribuir: number
}

export interface ClienteSingleDTO {
  nombre?: string
  rnc?: string
  clienteid?: number
  correo?: string
  telefono?: string
  grupo?: string
  tipo?: string
  limite_credito?: string
  fecha_limite?: string
  genera_ncf?: string
  tipo_consumo?: string
  referido?: string
}

export type Filtros = {
  grupo: string
  tipo: string
  status: string
  fecha_limite: string | null
  balance_cxc: string
}
