export type Roles = {
  rolid: number
  nombre: string
}

export type opcionesDto = {
  submoduloid: number
  nombre?: string
}

export type Modulo = {
  moduloid: number
  nombre?: string
  opcionesDto: opcionesDto | opcionesDto[]
}

export type Acciones = {
  accionid: number
  nombre: string
  isActive: boolean
}

export type Accesos = {
  accesoid: number
  nombre: string
  acciones: Acciones[]
  isActive: boolean
}

export type Submodulos = {
  submoduloid: number
  nombre: string
  accesos: Accesos[]
}

export type ModulosPermiso = {
  moduloid: number
  nombre: string
  submodulos: Submodulos[]
}
