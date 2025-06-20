export type Roles = {
  rolid: number
  nombre: string
  modulos: moduloDTO[]
}
export type moduloDTO = {
  moduloid: number
  nombre?: string
}

export type opcionesDto = {
  submoduloid: number
  nombre?: string
  accionesDtos: Acciones[]
}

export type Modulo = {
  moduloid: number
  nombre?: string
  opcionesDto: opcionesDto
}

export type Acciones = {
  accionid: number
  nombre: string
  isActive: boolean
  permisoid: number
}

export type Accesos = {
  accesoid: number
  nombre: string
  acciones: Acciones[]
  isActive: boolean
  permisoid: number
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
