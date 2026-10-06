const valor = JSON.parse(localStorage.getItem('Values')!)

export type AddGeneralsData = {
  UberClientKey: string
  UberSupplierKey: string
  OneSignalAppId: string
  AppSupplierKey: string
  FidelizacionSupplierKey: string
  FidelizacionClientKey: string
  FirebaseServerKey: string
  FirebaseClientKey: string
  AppServerKey: string
  AppClientKey: string
  CardNetClientKey: string
  CardNetSupplierKey: string
  PayPalClientKey: string
  PayPalSupplierKey: string
  StripeClientKey: string ,
  CarnetClientKey: string
  CarnetSupplierKey: string
  AzulMerchantId: string
  AzulAuth1: string
  AzulAuth2: string
  StriperClientKey: string
  StriperSupplierKey: string
  MagyPagoClientKey: string
  MagyPagoSupplierKey: string
  PedidosYaClientKey: string
  PedidosYaSupplierKey: string
  SpeedyClientKey: string
  SpeedySupplierKey: string
  SpeedyIsActive: boolean
  MandaoClientKey: string
  MandaoSupplierKey: string
  FedexClientKey: string
  FedexSupplierKey: string
  UPSClientKey: string
  UPSSupplierKey: string
  DHLClientKey: string
  DHLSupplierKey: string
  ActivePaymentMethod: string
  Efectivo: boolean
  EmpresaId: number
}

export const initialData: AddGeneralsData = {
    UberClientKey: '',
    UberSupplierKey: '',
    FidelizacionSupplierKey: '',
    FidelizacionClientKey: '',
    CardNetClientKey: '',
    CardNetSupplierKey: '',
    PayPalClientKey: '', 
    PayPalSupplierKey: '',
    StripeClientKey:'',
    CarnetClientKey: '',
    CarnetSupplierKey: '',
    FirebaseServerKey: '',
    FirebaseClientKey: '',
    OneSignalAppId: '',
    AppSupplierKey: '',
    AppServerKey: '',
    AppClientKey: '',
    AzulMerchantId: '',
    AzulAuth1: '',
    AzulAuth2: '',
    StriperClientKey: '',
    StriperSupplierKey: '',
    MagyPagoClientKey: '',
    MagyPagoSupplierKey: '',
    PedidosYaClientKey: '',
    PedidosYaSupplierKey: '',
    SpeedyClientKey: '',
    SpeedySupplierKey: '',
    SpeedyIsActive: false,
    MandaoClientKey: '',
    MandaoSupplierKey: '',
    FedexClientKey: '',
    FedexSupplierKey: '',
    UPSClientKey: '',
    UPSSupplierKey: '',
    DHLClientKey: '',
    DHLSupplierKey: '',
    ActivePaymentMethod: '',
    Efectivo: false,
    EmpresaId: valor.empresaId
  }
