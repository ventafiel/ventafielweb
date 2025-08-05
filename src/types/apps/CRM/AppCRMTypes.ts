export type AppCRMTypes = {
  id?: number
  empresaid?: number
  appName?: string
  appRNC?: string
  clientName?: string
  appStatus?: number
  creationDate?: Date
  updatedDate?: Date
  updated?: boolean
  isEneabled?: boolean
  appDetails?: Array<AppCRMDetailTypes>
  creator?: Creator
  creatorId?: number
  creatorName?: string
  creatorPhoto?: string
  responsible?: Responsible
  responsibleId?: number
  responsibleName?: string
  responsiblePhoto?: string
  seller?: seller
  sellerName?: string
  sellerPhoto?: string
  sellerCellType?: number
  sellerPhonenumber?: string
  empresaUserEmail?: string
  SellerId?: number

  lastStausUpdatedDate?: Date
  prospectCode?: string | undefined
  internalCategory?: number
  DaysSinceItsCreation?: string
  DaysSinceStatusChanged?: string
}

export type AppCRMValidationTypes = {
  appName?: boolean
  appNameText?: string
  appRNC?: boolean
  appRNCText?: string
  clientName?: boolean
  clientNameText?: string
  appStatus?: boolean
  appStatusText?: string
  creationDate?: boolean
  creationDateText?: string
  updatedDate?: boolean
  updatedDateText?: string
  updated?: boolean
  updatedText?: string
  isEneabled?: boolean
  isEneabledText?: string
  creator?: boolean
  creatorText?: string
  creatorId?: boolean
  creatorIdText?: string
  responsible?: boolean
  responsibleText?: string
  responsibleId?: boolean
  responsibleIdText?: string
  lastStausUpdatedDate?: boolean
  lastStausUpdatedDateText?: string
}

export type AppCRMDetailTypes = {
  id?: number
  app_Id?: number
  web_Site?: string
  app_Category?: number
  privacy_Policy?: string
  short_Description?: string
  long_Description?: string
  app_File?: string
  app_File_Name?: string
  store_to_be_Uploaded?: number
  theFile?: File | null
  files?: FileList | null
}

export type AppCRMDetailValidationTypes = {
  id?: boolean
  idText?: string
  app_Id?: boolean
  app_IdText?: string
  web_Site?: boolean
  web_SiteText?: string
  app_Category?: boolean
  app_CategoryText?: string
  privacy_Policy?: boolean
  privacy_PolicyText?: string
  short_Description?: boolean
  short_DescriptionText?: string
  long_Description?: boolean
  long_DescriptionText?: string

  // app_File?: boolean
  // app_FileText?: string
  store_to_be_Uploaded?: boolean
  store_to_be_UploadedText?: string
}

export type AppCrmFilesTypes = {
  lastModified: number
  lastModifiedDate: Date
  name: string
  size: number
  type: string
  webkitRelativePath: string
}

export type AppStatusHistoryTypes = AppCRMTypes & {
  appId?: number
  timeInStatus?: number
}

type User = {
  name: string
  photo: string
}
type Creator = User

type Responsible = User

type seller = User & {
  SellerId?: number
  CellType?: number
  email?: string
  phone?: string
}

export type AppsStoresCategories = {
  id: number
  category: string
  detail: string
  examples: string
  storeFrom: number
  isEneabled: boolean
}

export type ProspectsSelector = {
  companyName?: string
  contactCode?: string
}
