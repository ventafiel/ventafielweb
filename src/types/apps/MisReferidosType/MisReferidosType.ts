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
  pacienteId?: number  // ID del paciente en el sistema
  IdProfile?: number  // ID del perfil/usuario asociado al paciente
  nombres: string
  telefono?: string
  correo?: string
  cedula?: string
  UsuarioName?: string
  UsuarioCorreo?: string
  foto?: string
  pais?: string
  estado?: string
  ciudad?: string
  aseguradora?: string | number
  resultadosPendientes?: number
  resultadosCompletados?: number
  Indicaciones?: number
  indicaciones?: number  // Campo del API en minúscula
}

export type SolicitudMedicaType = {
  idSolicitudMedica: number
  pacienteId: number
  nombreSolicitud: string
  fechaSolicitud: string
  descripcion?: string | null
  estado?: string | null
  completado: boolean
  montoSeguro?: number
}

