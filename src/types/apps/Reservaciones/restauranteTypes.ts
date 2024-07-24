// Type Imports
export type RestauranteType = {
  editar: string
  id: number,
  nombre: string
  cantidad: number
  cantidad_Persona: number
  localizacion: string,
  Localidades: [{Id: number, nombre:string}],
  descripcion: string
  precio: number,
  enable: boolean
}

export type ZonaType = {
  editar: string,
  ID: number,
  nombre: string
  precio: number
}
