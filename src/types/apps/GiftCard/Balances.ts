export type BalanceType = {
  tarjetaid?: string
  empresaid?: number
  balance?: number
  status?: string
  cedula?: string
  fecha_ultimo_consumo?: string
  monto_ultimo_consumo?: number
  fecha_ultima_recarga?: string
  monto_ultima_recarga?: number
}

export type BalanceCardsType = {
  consumesOfYear?: { months: number; total: number }[]
  weekCardCount?: never[]
  balancePorcentage?: {
    balanceTotal?: number
    porcentage?: number
  }
  consumoDelAnio?: number
  compraDelAnio?: number
  transferencias?: number
}
