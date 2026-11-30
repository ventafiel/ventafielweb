export type VendedoresTableTypes = {
  usuarioid: number
  nombre: string
  correo: string
  clave: string
  foto: string | null
  status: string
  tipo: string
  fecha: string
  empresaid: number
  clienteid: number
  jtoken: string | null
  DueDate: string | null
  sellerId: number | null
  superViserSellerId: number | null
  nombre_supervisor: string | null
  correo_supervisor: string | null
  foto_supervisor: string | null
  telefono: string | null
  direccion: string | null
  empleadoid: number | null
  pais: string | null
  paisid: number | null
  ciudad: number | null
  bandera: string | null
  ciudadid: number | null
  cantidadVendedores: number
  puedeCrearVendedor: boolean
  supervisados: number
}

export type Permisos = {
  cantidadVendedores: number
  puedeCrearVendedor: boolean
}

export type Employee = {
  id?: number | null
  accountType?: number
  address: string
  approaches: string
  bankAccount: string
  bloodType: number | null
  cVtUrl: string
  calculatedSalary?: number
  civilStatus: number
  codEmployeer: string
  commentSupervisor: string
  companySelected: string
  conductUrl: string
  contractUrl: string
  createdAt: string
  dateOfBirth: Date | null
  deparmentId: number | null
  depurateDate?: Date | null
  direcctionID?: number | null
  documentNumber: string
  documentUrl: string
  email: string
  extension: string
  fleet: string
  formPayment: number
  isContractor: boolean
  isForeigner: boolean
  lastName: string
  lastSalary: string
  license: string
  mapsUrl: string
  medicalAnalysisUrl: string
  motiveForDeletion: string
  name: string
  no_Pase: string
  noteRRHH: string
  payrollType: number
  phoneNumber: string
  positionID: number | null
  profession: string
  qtyChildren: string
  requirements: string
  salary: number
  secondLastName: string
  secondName: string
  sex: number
  cellType: number
  startDate: Date | null
  status: string
  superVisorID: number | null
  turn: number
  userID: string
  imageUrl: string
  pertainingCompany: string
  urlimagen: string
  UserID: number
  paisid: number
  ciudadid: number
}

export type Pais = {
  paisid: number
  nombre: string
  bandera: string
}

export type Ciudad = {
  paisid: number
  ciudadid: number
  nombre: string
}

export type VendedoresModel = {
  id: number
  firstName: string
  lastName: string
  birthDate: Date | null
  username: string
  password: string
  email: string
  salesPersonCode: string
  supportSellerCode?: number
  customerServiceExec_: string
  paymentAgentExec: string
  paisid: number | null
  ciudadid: number | null
  cantidadVendedores: number
  puedeCrearVendedor: boolean
  employee: Employee
}

// filtros

export type GerenciaFilterType = {
  color: string
  companySelected: string
  createdAt: string
  createdBy: string | null
  id: number
  motiveForDeletion: string | null
  name: string
  isEneable: boolean
}

type DepartmentDTO = {
  id: number
  name: string
  direcctionID: number
}

export type CargoFilterType = {
  companySelected: string
  createdAt: string
  deparmento: DepartmentDTO
  direcctionID: number
  name: string
  id: number
  isSupervisor: boolean
  supervisorName: string | null
}

type DireccionDTO = {
  id: number
  name: string
  isEneable: boolean
}

type EncargadoDTO = {
  id: number
  name: string
  imageUrl: string
}

export type DepartamentoFilterType = {
  companySelected: string
  createdAt: string
  direccion: DireccionDTO
  name: string
  isEneable: boolean
  encargado: EncargadoDTO
  id: number
  roleName: string | null
}

export type SupervisorFilterType = {
  id: number
  fullName: string
}
export type SellerType = {
  usuarioid?: number
  sellerId: number
  nombre: string
  foto?: string
  rolid?: number
}

export type SellerForKpiType = {
  id: string
  name: string
  avatar: string
  factor: number

}

export type SupervisorData = {
  usuarioid: number
  nombre: string
  foto: string
  correo: string
  sellerId: number
  superViserSellerId: number
}

export type SupervisorInfo = {
  supervisorData: SupervisorData
  sellerIdSupervisados: number[]
}
