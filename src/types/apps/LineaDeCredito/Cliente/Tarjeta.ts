export interface TarjetaInfo {
  tarjetaid: string
  nombre?: string
  identificacion?: string
  correo?: string
  balance?: number
  fecha_emision?: string
  fecha_vence?: string
  tarjetahabienteid?: number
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
