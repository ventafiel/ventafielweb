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

export type Filtros = {
  grupo: string
  tipo: string
  status: string
  fecha_limite: string | null
  balance_cxc: string
}
