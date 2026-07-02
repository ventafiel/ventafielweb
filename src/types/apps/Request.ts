export type RequestType = {
  ClientCode?: string
  companyCode?: string
  fecha?: Date
  closeDate?: string
  productCode?: number
  moduleCode?: number
  serviceTypeId?: number
  serviceType?: string
  statuss?: number
  id?: number
  validate?: boolean
  product?: string
  serviceRequestId?: number
  Tecnico?: string
  valoracionId?: number
  ComentarioValoracion?: number
  createdBy?: string
  comentary?: string
  sla?: number
  reference?: string
  CreatedByAccount?: number
  CodeCreated?: number
  cantidad?: number
  file?: File[]
}

export type SupportRequestMappedType = {
  SolicitudID: number;
  clienteID: number;
  nombreCliente: string;
  empresaID: number;
  titulo: string;
  tipoSolicitud: string;
  fechaSolicitud: string;
  descripcion: string;
  estado: string;
  adjunto: string;
};


export interface ModuleSelector {
  moduleCode: number;
  moduleName: string;
}