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
  moduloid?: number
  accionesDtos: Acciones[]
}

export type Modulo = {
  moduloid: number
  nombre?: string
  opcionesDto: opcionesDto
}

/**
 * Acciones que se pueden realizar
 */
export type Acciones = {
  accionid: number
  nombre: string
  isActive?: boolean
  permisoid?: number

  /** ID del acceso al que pertenece la acción (Ver, Crear, etc.). */
  accesoid?: number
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
  moduloid?: number
}

export type ModulosPermiso = {
  moduloid: number
  nombre: string
  submodulos: Submodulos[]
}
