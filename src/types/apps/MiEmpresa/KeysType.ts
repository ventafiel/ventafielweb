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
  CardNeSupplierlientKey: string
  PayPalClientKey: string
  PayPalSupplierKey: string
  CarnetClientKey: string
  CarnetSupplierKey: string
  AzulClientKey: string
  AzulSupplierKey: string
  StriperClientKey: string
  StriperSupplierKey: string
  MagyPagoClientKey: string
  MagyPagoSupplierKey: string
  PedidosYaClientKey: string
  PedidosYaSupplierKey: string
  SpeedyClientKey: string
  SpeedySupplierKey: string
  MandaoClientKey: string
  MandaoSupplierKey: string
  FedexClientKey: string
  FedexSupplierKey: string
  UPSClientKey: string
  UPSSupplierKey: string
  DHLClientKey: string
  DHLSupplierKey: string
  EmpresaId: number
}

export const initialData: AddGeneralsData = {
    UberClientKey: '',
    UberSupplierKey: '',
    FidelizacionSupplierKey: '',
    FidelizacionClientKey: '',
    CardNetClientKey: '',
    CardNeSupplierlientKey: '',
    PayPalClientKey: '', 
    PayPalSupplierKey: '',
    CarnetClientKey: '',
    CarnetSupplierKey: '',
    FirebaseServerKey: '',
    FirebaseClientKey: '',
    OneSignalAppId: '',
    AppSupplierKey: '',
    AppServerKey: '',
    AppClientKey: '',
    AzulClientKey: '',
    AzulSupplierKey: '',
    StriperClientKey: '',
    StriperSupplierKey: '',
    MagyPagoClientKey: '',
    MagyPagoSupplierKey: '',
    PedidosYaClientKey: '',
    PedidosYaSupplierKey: '',
    SpeedyClientKey: '',
    SpeedySupplierKey: '',
    MandaoClientKey: '',
    MandaoSupplierKey: '',
    FedexClientKey: '',
    FedexSupplierKey: '',
    UPSClientKey: '',
    UPSSupplierKey: '',
    DHLClientKey: '',
    DHLSupplierKey: '',
    EmpresaId: valor.empresaId

  }