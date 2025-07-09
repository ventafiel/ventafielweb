export type RequestType = {
  ClientCode?: string
  companyCode?: string
  fecha?: string
  closeDate?: string
  productCode?: number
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
