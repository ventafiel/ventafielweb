export type FacturaType = {
    productos: [{nombre?: string, codigo?: string, itbis?: number}]
    getOperarios: [{usuario?: string}]
    getTerminales: [{terminal?: string, nombre?:string} ]
    getClientes: {nombre?: string, rnc?: string} 
    tiposFacturas:{tipos:[{nombre?: string, tipo?: number}] }
    RncEmpresa:{rnc?: string, nombre?: string}
    Monto:number
    Forma_de_Pago: [{nombre?:string, value?:number}]
    Fecha:Date,
    Detalle: string

}
