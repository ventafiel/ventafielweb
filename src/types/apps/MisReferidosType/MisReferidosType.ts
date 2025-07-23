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
  nombre: string
  telefono: string
  correo: string
  fecha: string
  UsuarioName: string
  UsuarioCorreo: string
  foto: string
  completado: boolean
  codigo: string
}