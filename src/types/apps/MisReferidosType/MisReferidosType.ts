export type MisReferidosType = {
    Id: number
    estado: string
    cliente: string
    fecha: string
    monto: number
    comision: number
    pago: string
  }


  export type ReferidoFormData = {
  nombre: string
  telefono: string
  correo: string
  completado: number
  usuarioId: number
  empresaid: number
  codigo: string
}


export type AutorizacionesType = {
  Id: number
  nombres: string
  resultadosPendientes: number
  resultadosCompletados: number
  Indicaciones: number
}