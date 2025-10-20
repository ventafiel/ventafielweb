export type ClientesTableTypes = {
  id?: number
  phoneNumber: string // phoneNumber
  name: string // name
  email: string // email
  imagenCliente?: string
  address: string // address
  sector: string // sector
  city: string // city
  clientType: string
  tamaño: string
  employeesQuantity: string
  plan: string
  apps: string
  clasification: string
  verProductos: string
  salesPersonName: string // salesPersonName
  correoVendedor: string
  salesPersonPhoto?: string // salesPersonPhoto
  acciones?: string
  nombreSupervisor?: string
  correoSupervisor?: string
  fotoSupervisor?: string
  fotoPais?: string
  nombrePais?: string
  principalContact?: PrincipalContact
  appForm?: AppForm
  productsIds?: number[]
  empresaId?: number
  customerService?: string
  clientCode?: string
  salesPersonCode?: string
  dealsCount?: number
}

type PrincipalContact = {
  area: string
  cargo: string
  ciudad: string
  correo: string
  direccion: string
  empresaid: number
  estado: string
  id: number
  nombre: string
  pais: string
  telefono: string
}

type AppForm = {
  categoria: string
  correoElectronicoContacto: string
  descripcionBreve: string
  descripcionCompleta: string
  empresaid: number
  id: number
  nombre: string
  paginaWeb: string
  politicaPrivacidad: string
}

export type ClientesInfo = {
  name?: string
  clientCode?: string
  address?: string
  city?: string
  sector?: string
  contact?: string
  phoneNumber?: string
  salesPersonName?: string
  salesPersonPhoto?: string
  salesPersonCode?: string
  email?: string
  vatRegistrationNumber?: string
  primaryContactNumber?: string
  primaryContactName?: string
  companyId?: string
  date_Login?: string | null
  date_Logoff?: string | null
  currencyCode?: string
  status?: string | null
  statusId?: number
  clasification?: string
  customerService?: string
  customerServiceName?: string
  customerServiceImage?: string
  productCount?: number | null
  contractStatus?: number
  zone?: string
  contactNo?: string
  attachmentFileName?: string | null
  attachmentUrl?: string
  paymentDay?: string
  clientType?: string
  activeInPortal?: number
  inactiveInPortal?: number
  webPage?: string | null
  anniversaryDate?: string | null
  expirationDate?: string | null
  lista?: string | null
  employeesQuantity?: string
  pcQuantity?: string
  vehiclesQuantity?: string
  clientQuantity?: string
  accountReceivable?: string
  accountReceivableCode?: string
  agentPhoto?: string
  statusNavixy?: boolean
  overdueBillsQty?: number
  principalContact?: PrincipalContact
  appForm?: AppForm
  productsIds?: number[]
  productsNames?: string[]
  reservationId?: number
  empresaId?: number
  appInstagram?: string
  TipoEmpresaMarketplace?: string
}

export type FormDataType = {
  name?: string
  clientCode?: string
  address?: string
  city?: string
  sector?: string
  contact?: string
  phoneNumber?: string
  salesPersonName?: string
  salesPersonPhoto?: string
  salesPersonCode?: string
  email?: string
  vatRegistrationNumber?: string
  primaryContactNumber?: string
  primaryContactName?: string
  companyId?: string
  date_Login?: string | null
  date_Logoff?: string | null
  currencyCode?: string
  status?: string | null
  statusId?: number
  clasification?: string
  customerService?: string
  customerServiceName?: string
  customerServiceImage?: string
  productCount?: number | null
  contractStatus?: number
  zone?: string
  contactNo?: string
  attachmentFileName?: string | null
  attachmentUrl?: string
  paymentDay?: string
  clientType?: string
  activeInPortal?: number
  inactiveInPortal?: number
  webPage?: string | null
  anniversaryDate?: string | null
  expirationDate?: string | null
  lista?: string | null
  employeesQuantity?: string
  pcQuantity?: string
  vehiclesQuantity?: string
  clientQuantity?: string
  accountReceivable?: string
  accountReceivableCode?: string
  agentPhoto?: string
  statusNavixy?: boolean
  overdueBillsQty?: number
}
