export type ClientesTypes = {
  acciones: string

  idProfile: number
  empresaId: number
  nombre: string
  apellido: string
  direccion: string
  correo?: string
  contraseña: string
  telefono: string
  isEnable: boolean
  confirmPassword: string
  imageUrl: string
  cedula: string
  pais?: number
  estado?: number
  fechaCreacion?: string | null
}

export type CountryMap = {
  countryId?: number
  country?: string
  countryCode?: string
}[]

export interface OrdersByClientsType {
  clienteId: number
  nombreCliente?: string
  cantidadCompras: number
  montoComprado: number
  ultimaCompra?: string
}
