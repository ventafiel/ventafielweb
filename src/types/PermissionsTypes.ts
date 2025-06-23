export interface AccionDto {
  accionid: number
  accesoid: number
  nombre: string
  link: string | null
  submoduloid?: number
}

export interface Submodulo {
  submoduloid: number
  nombre: string
  link: string
  tipoUsuario: string | null
  accionesDtos: AccionDto[]
}

export interface Modulo {
  moduloid: number
  nombre: string
  link: string
  submodulos: Submodulo[]
}

export interface PermissionsState {
  modulos: Modulo[]
  acciones: AccionDto[]
  isLoaded: boolean
  hasPermissionsConfig: boolean
  setModulos: (modulos: Modulo[]) => void
  setAcciones: (acciones: AccionDto[]) => void
  setHasPermissionsConfig: (hasConfig: boolean) => void
  hasPermission: (accionId: number) => boolean
  hasPermissionByName: (accionName: string) => boolean
  hasPermissionBySubmodulo: (submoduloId: number, accionId: number) => boolean
  hasPermissionBySubmoduloName: (submoduloName: string, accionName: string) => boolean
  getAccionesBySubmodulo: (submoduloId: number) => AccionDto[]
  getAccionesBySubmoduloName: (submoduloName: string) => AccionDto[]
}
