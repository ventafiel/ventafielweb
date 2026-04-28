// Type Imports
export type RestauranteType = {
  editar: string
  id: number,
  nombre: string
  cantidad: number
  cantidad_Persona: number
  localizacion: string,
  Localidades: [{Id: number, nombre:string}],
  localizacionName: string,
  descripcion: string
  precio: number,
  enable: boolean
}

export type ZonaType = {
  editar: string,
  ID: number,
  EmpresaId: number,
  Nombre: string
  IMG_url: string
  Precio: number,
  isEnable: boolean,
  Enable_Precio: boolean,
  SucursalNombre?: string
}
