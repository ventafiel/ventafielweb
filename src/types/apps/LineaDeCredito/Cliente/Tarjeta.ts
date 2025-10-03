export interface TarjetaInfo {
  tarjetaid: string
  nombre?: string
  identificacion?: string
  correo?: string
  balance?: number
  fecha_emision?: string
  fecha_vence?: string
  tarjetahabienteid?: number
  tarjetaHabiente?: string
  status?: string
  grupo?: string
  subgrupo?: string
  placa?: string
  kilometraje?: string
  vehiculo?: string
  celular?: string
  controlada?: string
  asignacion?: number
  tipoconsumo?: string
  Metodo_Autorizacion?: string
  ultima_recarga?: number
  fecha_ultima_recarga?: string
  controlada_visible?: boolean
  monto_tope?: number
  tipo_monto_tope?: string
  tanque?: number
  cantidad_galon?: number
}

export interface RecargaTarjeta {
  tarjetaid: string
  monto: number
  concepto: string
  accion: string
  empresaid: number
  clienteid: number
  usuarioid: number
}

export interface EventoTarjeta {
  id: number
  tarjeta: string
  usuario: string
  fecha: string
  evento: string
}

export interface TarjetaDetalle {
  tarjetaid: string
  nombre: string
  grupo: string
  subgrupo: string
  celular: string | null
  vehiculo: string
  placa: string
  kilometraje: string
  tipoconsumo: string
  asignacion: number
  monto_tope: number
  tanque: number
  referencia1: string
  referencia2: string
  referencia3: string
  metodo_Autorizacion: number
  gps: number
  requierePlaca: boolean
}

export interface ModificarTarjeta {
  tarjetaid: string
  nombre: string
  clienteid: number
  empresaid: number
  grupoid: number
  subgrupoid: number
  celular: string | null
  vehiculo: string
  placa: string
  kilometraje: string
  tipoconsumo: string
  asignacionFija: number
  montoTope: number
  tipoMontoTope: string
  capacidadTanque: number
  referencia1: string
  referencia2: string
  referencia3: string
  productoConsumoId: number
  toleranciaMinuto: number
  metodoAutorizacion: number
  tracker: number
  pedirPlaca: boolean
  lunes: boolean
  martes: boolean
  miercoles: boolean
  jueves: boolean
  viernes: boolean
  sabado: boolean
  domingo: boolean
  usuarioid: number
  cantidad_galon: number
}
