export type Values = {
  clientcode?: string
  clienteId?: number
  usuarioid?: number
  usuarioRolId?: number
  companycode?: string
  empresaId?: number
  empresaName?: string
  rnc?: string
  tipoUsuariO?: string
  colorWeb?: string
  imageURL?: string
  correo?: string
  photoUsuario?: string
  modulos?: modulos
  ContactCode?: string
}

export type Token = {
  token?: string
}

export type modulos = {
  moduloid?: number
  nombre?: string
  link?: string
  accionesDtos?: opcionesDto
}

export type opcionesDto = {
  accionid?: number
  nombre?: string
  link?: string
}
