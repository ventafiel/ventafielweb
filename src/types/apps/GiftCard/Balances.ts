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
    balanceTotal: number
    porcentage?: number
  }
  consumoDelAnio?: { total: number; mes: number }[]
  compraDelAnio?: { total: number; mes: number }[]
  transferencias?: { total: number; dia: number }[]
  balanceTotal?: {
    balanceTotal: number
    porcentaje?: number
  }
}
