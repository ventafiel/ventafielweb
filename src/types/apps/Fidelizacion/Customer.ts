export type CustomerType = {
  tarjetaid: string
  cedula: string
  nombre: string
  contrasena: string
  direccion1: string
  direccion2: string
  telefono: string
  celular: string
  oficina: string
  correo: string
  tipoid: number
  referencia: string
  conyugue_telefono: string
  sexo: string
  estado_civil: string
  fecha_nac: Date | null
  conyugue_nombre: string
  fecha_boda: Date | null
  tarjeta_referido: string
  countryID: number
  regionID: number
  cityId: number
  latitud: string
  longitud: string
  zipcode: string
  envia_sms: number
  pasatiempo: string
  subtipoid: number
  vehiculo_marca: string
  vehiculo_modelo: string
  vehiculo_ano: number
  vehiculo_color: string
  vehiculo_placa: string
  vehiculo_chasis: string
  vehiculo_km: number
  vehiculo_gomas: string
  vehiculo_seguro: string
  vehiculo_poliza: string
  vehiculo_vence: Date | null
  equipo_serie: string
  equipo_label: string
  equipo_marca: string
  equipo_modelo: string
  equipo_disco: string
  equipo_bateria: string
  equipo_memoria: string
  vencimiento: Date | null
  typePlan?: string

}
