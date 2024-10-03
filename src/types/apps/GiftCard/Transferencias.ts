export type TransferenciasType = {
  Transferenciasid?: string
  fecha?: string
  monto?: string
  nombre?: string
  tarjetaid?: string
  metodo?: string
  pais?: string
}

export type TransferenciaCard = {
  transferenciasDelAño: Array<number>
  transferenciasUltimoMes: {
    total_transferencias: number
  }
  transferenciasPromedioDiario: {
    promedio_diario: number
  }
  totalTransferenciasLocales: {
    cantidad_transacciones: number
  }
  totalTransferenciasInternacionales: {
    cantidad_transacciones: number
  }
}
