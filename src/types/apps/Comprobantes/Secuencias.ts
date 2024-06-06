export type Secuencia = {
  ncfids: number
  rnc: string
  tipo: string
  fijo: string
  desde: number
  hasta: number
  ultimo: number
  restan: number
  fecha_vence: string | Date
  secuenciaActual: number
  detener: string
}

export type SecuenciasTypes = Secuencia[]
