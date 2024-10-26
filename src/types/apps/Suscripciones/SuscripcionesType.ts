export type ClientesType = {
  id: number
  usuarioid: number
  nombreUsuario: string
  correoUsuario: string
  fotoUsuario: string
  empresaid: number
  suscripcionid: number
  fechacreacion: string
  fechaproximopago: string
  status: 'ACT' | 'INA' | null
}

export type ConfiguracionType = {
  id: number
  empresaid: number
  nombre: string
  tipopago: string
  precio: number
  cantidadmaxima: number
  cantidadsuscriptos: number
  descripcion: string
  terminoscondiciones: string
  status: string
  cuposdisponibles: number
}

export type InsertSuscription = {
  suscripcionid?: number
  empresaid: number
  nombre: string
  tipopago: string
  precio: number | null
  cantidadMaxima: number | null
  descripcion: string
  terminoscondiciones: string
  status: string
}
