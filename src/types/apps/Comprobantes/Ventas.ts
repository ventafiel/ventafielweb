export type VentasType = {
  tipoFactura?: string
  numero?: string
  fecha?: Date
  rnc?: string
  rnc_cliente?: string
  referencia?: string
  nombre_cliente?: string
  tarjetaHabiente?: string
  identificacion?: string
  producto?: string
  tarjetaid?: string
  cantidad?: number
  monto?: number
  impuesto?: number
  total?: number
  terminal?: string
  operario?: string
  grupo?: string
  kilometraje?: string
  rendimiento?: number
  estado?: string
  tipoFactura?: string
  numero?: string
  fecha?: Date
  rnc?: string
  rnc_cliente?: string
  referencia?: string
  nombre_cliente?: string
  tarjetaHabiente?: string
  identificacion?: string
  producto?: string
  tarjetaid?: string
  cantidad?: number
  monto?: number
  impuesto?: number
  total?: number
  terminal?: string
  operario?: string
  grupo?: string
  kilometraje?: string
  rendimiento?: number
  estado?: string
}

export type VentasCardsType = {
  consumosLastYearByMonth?: { months: string; count: number }[]
  consumosSemanaPasada?: number
  impuestoSemanaPasada?: number
  propinaSemanaPasada?: number
  totalSemanaPasada?: number
  consumosLastYearByMonth?: { months: string; count: number }[]
  consumosSemanaPasada?: number
  impuestoSemanaPasada?: number
  propinaSemanaPasada?: number
  totalSemanaPasada?: number
}

export type FiltroType = {
  productos: [{ nombre?: string }]
  getOperarios: [{ usuario?: string }]
  getTerminales: [{ terminal?: string }]
  getClientes: [{ nombre?: string }]
  tiposFacturas: { tipos: [{ nombre?: string; tipo?: number }] }
  sucursales: [{ rnc?: string; nombre?: string }]
}

export type FiltroType = {
    productos: [{nombre?: string}]
    getOperarios: [{usuario?: string}]
    getTerminales: [{terminal?: string} ]
    getClientes: [{nombre?: string} ]
    tiposFacturas:{tipos:[{nombre?: string, tipo?: number}] }
    sucursales:[{rnc?: string, nombre?: string}] 
}
