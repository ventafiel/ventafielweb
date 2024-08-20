export type Cliente = {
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
  referencia: string | null
  tipo: string | null
  balance_tarjetas: number
  disponible_distribuir: number
}
