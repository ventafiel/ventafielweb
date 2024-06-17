export type Secuencia = {
  ncfids: number
  ncfid: number
  rnc: string
  tipo: string
  fijo: string
  desde: number
  hasta: number
  ultimo: number
  restan: number
  fecha_vence: string | Date
  secuenciaActual: number
  detener: Boolean | number
  tipoid: number
}

export type SecuenciasTypes = Secuencia[]
