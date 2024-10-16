export type ClientesType = {
  id: number
  status: string
  cliente: string
  total: number
  issued_date: string
  balance: number
  acciones: string
}

export type ConfiguracionType = {
  id: number
  categoria: string
  estado: string
  descripcion: string
}

export type CrearType={
  nombre:string
  tipo_pago:string
  precio:number
  cantidad_subs:number
  descripcion:string
  terms_conds:string
}
