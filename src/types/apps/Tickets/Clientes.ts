export type Clientes = {
  clienteid: number
  empresaid: number
  nombreCliente: string
  nombreEmpresa: string
  clienteRnc: string
  empresaRnc: string
  status: string
  balance_credito: number
  balance_prepago: number
  balance: number
  limite_credito: number
  fecha_limite: string | null
  termino: string
  balance_cxc: number
  grupo: string | null
  referencia: string
  tipo: string
  balance_tarjetas: number
  disponible_distribuir: number
}

export type DataClientes = {
  totalCxc: number
  clientes: Clientes[]
}
