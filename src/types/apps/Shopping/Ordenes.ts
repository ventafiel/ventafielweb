export type OrdenType = {
  ID: number
  ClienteID: number
  EmpresaID: number
  PaymentID: number
  Subtotal: number
  Total: number
  StatusID: number
  Fecha: Date
  review: number
  comment: string
  Cliente: string
  NombreEstado: string
  Pago: string
  TarifaEnvio: number
  DireccionEntrega: string
  Correo: string
  Tarjeta: number
  CompraID?: number | string | null
  CompraId?: number | string | null
  compraId?: number | string | null
  purchaseid?: number | string | null
  purchaseId?: number | string | null
  PurchaseId?: number | string | null
  transactionId?: number | string | null
  TransactionId?: number | string | null
  imagenCliente: string
  DeliveryName: string
  NombreDelivery: string
  FotoDelivery: string
  PlataformaDelivery?: string | null
  appName?: string
  nombreApp?: string
  NombreApp?: string
  AppName?: string
  origenApp?: string
  OrigenApp?: string
}

export type productosType = {
  ID: number
  OrdenID: number
  ProductoID: number
  QTY: number
  ITBS: number
  Monto: number
  empresaid: number
  revenue: number
  nombreproduct?: string
  descriptionproduct: string
  variantId: number
  ProductoPrincipalId?: number | null
  QTYDecimal?: number | null
  UOM?: string | null
  TarifaEnvio: number
  DireccionEntrega: string
  Total: number
  NombreProducto?: string
  image?: string
}
export type OrderMountsType = {
  OrdenID: number
  Subtotal: number
  TotalITBIS: number
  TarifaEnvio: number
  Total: number
}

export type ActivityOption ={
  ID: number;
  Nombre: string;
  Descripcion : string;
  Done: number;

}

