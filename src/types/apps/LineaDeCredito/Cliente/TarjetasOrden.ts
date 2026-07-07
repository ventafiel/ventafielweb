export type TarjetaOrdenEstatus = {
  id: number
  estatus: string
}

export type TarjetaOrden = {
  ordenId: number
  empresaId: number
  clienteId: number
  cantidad: number
  createdAt: string
  tipoConsumo: number | null
  estatus: number | null
  fechaAprovacion: string | null
  fechaEntrega: string | null
  isDelete: boolean
}

export type TarjetahabienteOrden = {
  ordenId: number
  nombre: string
  cedula: string
  celular: string | null
  correo: string | null
  placa: string | null
  km: number | null
}

export type TarjetahabienteOrdenForm = {
  nombre: string
  cedula: string
  celular: string
  correo: string
  placa: string
  km: string
}

export type TarjetaOrdenCreate = {
  empresaId: number
  clienteId: number
  cantidad: number
  tipoConsumo?: number
  estatus?: number
}

export type TarjetaOrdenCompletaCreate = {
  orden: TarjetaOrdenCreate
  tarjetahabientes: {
    nombre: string
    cedula: string
    celular?: string | null
    correo?: string | null
    placa?: string | null
    km?: number | null
  }[]
}

export type TarjetaOrdenUpdate = {
  estatus?: number
  tipoConsumo?: number
  fechaAprovacion?: string
  fechaEntrega?: string
}
