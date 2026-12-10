export type FacturaType = {
  tipoFactura: string
  telefono: string
  usuario: string
  numero: string
  fecha: string
  rnc: string
  rnc_cliente: string
  referencia: string | null
  nombre_cliente: string
  tarjetaHabiente: string | null
  identificacion: string | null
  producto: string
  tarjetaid: string
  cantidad: number
  monto: number
  impuesto: number
  total: number
  terminal: string
  operario: string
  grupo: string | null
  kilometraje: string | null
  rendimiento: string | null
  estado: string
  propina: number | null
  fecha_vence: string | null
  formapago: string | null
  nombreEmpresa: string | null
  direccion1: string | null
  direccion2: string | null
  direccion3: string | null
  ncf: string | null
  encfTracker: string | null
  StatusDgii?: string | null
  statusDgii?: string | null
  ncfModificado: string | null,
  fechaModificado: string | null
}

export type FacturaCardsType = {
  canceladasPorMes?: number
  canceladasPorYear?: number
  totalPorMes?: number
  totalPorYear?: number
  tiposConsumos?: { nombre_tipo: string; count: number }[]
  sumaConsumosSemanaPasada?: number
  sumaImpuestosSemanaPasada?: number
  consumosDelMesPorDia?: { days: number; count: number }[]
  consumosDelAñoPorMes?: { months: string; count: number }[]
  porcentajeCanceladasPorMes?: number
  porcentajeCanceladasPorYear?: number
}
