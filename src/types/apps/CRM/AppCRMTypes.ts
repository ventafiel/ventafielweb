import { atom } from 'jotai';
import { atomWithReset } from 'jotai/utils';


export type AppCRMTypes = {
  id?: number
  empresaid?: number
  appName?: string
  appRNC?: string
  photoApp?: string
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
  tipoMarketplace?: string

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


export type ClientInformation = {
    ClientType: number | undefined,
    ClientCode: string | undefined,
    BusinessName: string | undefined,
    BusinessRNC: string | undefined,
    BusinessAdress: string | undefined,
    BusinessCountry: string | undefined,
    BusinessCity: string | undefined,
    BusinessState: string | undefined,
    BusinessPhone: string | undefined,
    BusinessEmail: string | undefined,
    ContactName: string | undefined,
    ContactPhone: string | undefined,
    ContactEmail: string | undefined,
    SocialNetOrSiteLink: string | undefined,
    AppName: string | undefined,
    AppCategory: string | undefined,
    AppWebLink: string | undefined,
    AppShortDescription: string | undefined,
    AppDescription: string | undefined,
    AppPrivacyPolices: string | undefined,
    AppInstagram: string | undefined,
    ProductType: string[] | undefined,
    ReservationType: string | undefined,
    TipoEmpresaMarketplace: string | undefined,
    appCreation?: boolean

}

export type Product = {
    servicioid: number,
    nombre: string
    tipoServicio: string
}

export type AppCategory = {
    id: number,
    category: string

}

export type ReservationType = {
    id: number,
    nombre: string
}

export type ClientParams = {
    clientCode: string
    contactCode: string
    TipoEmpresaMarketplace?: string
}




export const initialFormData: AppCRMTypes = {
    id: 0,
    empresaid: 0,
    appName: "",
    appRNC: "",
    clientName: "",
    appStatus: 0,
    creationDate: new Date(),
    updatedDate: new Date(),
    updated: false,
    isEneabled: false,
    appDetails: [],
    creator: {
        name: "",
        photo: ""
    },
    creatorId: 0,
    creatorName: "",
    creatorPhoto: "",
    responsible: {
        name: "",
        photo: ""
    },
    responsibleId: 0,
    responsibleName: "",
    responsiblePhoto: "",
    lastStausUpdatedDate: new Date(),
    prospectCode: "",
    internalCategory: 0,
    DaysSinceItsCreation: "",
    DaysSinceStatusChanged: "",
    tipoMarketplace: ""
}

export const initialFormvalidationData: AppCRMValidationTypes = {
    appName: true,
    appNameText: "",
    appRNC: true,
    appRNCText: "",
    clientName: true,
    clientNameText: "",
    appStatus: true,
    appStatusText: "",
    creationDate: true,
    creationDateText: "",
    updatedDate: true,
    updatedDateText: "",
    updated: true,
    updatedText: "",
    isEneabled: true,
    isEneabledText: "",
    creator: true,
    creatorText: "",
    creatorId: true,
    creatorIdText: "",
    responsible: true,
    responsibleText: "",
    responsibleId: true,
    responsibleIdText: "",
    lastStausUpdatedDate: true,
    lastStausUpdatedDateText: ""

}


export const ClientInformationForm = atom<ClientInformation>({
    ClientType: 1,
    ClientCode: '',
    BusinessName: '',
    BusinessRNC: '',
    BusinessAdress: '',
    BusinessCountry: 'DO',
    BusinessCity: '',
    BusinessState: '',
    BusinessPhone: '',
    BusinessEmail: '',
    ContactName: '',
    ContactPhone: '',
    ContactEmail: '',
    SocialNetOrSiteLink: '',
    AppName: '',
    AppCategory: '',
    AppWebLink: '',
    AppShortDescription: '',
    AppDescription: '',
    AppPrivacyPolices: '',
    AppInstagram: '',
    ProductType: [],
    ReservationType: '',
    TipoEmpresaMarketplace: ''
});


export const ValidationErrorsAtom = atomWithReset({
    ClientType: '',
    BusinessName: '',
    BusinessRNC: '',
    BusinessAdress: '',
    BusinessCountry: '',
    BusinessCity: '',
    BusinessState: '',
    BusinessPhone: '',
    BusinessEmail: '',
    ContactName: '',
    ContactPhone: '',
    ContactEmail: '',
    SocialNetOrSiteLink: '',
    AppName: '',
    AppCategory: '',
    AppWebLink: '',
    AppShortDescription: '',
    AppDescription: '',
    AppPrivacyPolices: '',
    AppInstagram: '',
    ProductType: '',
    ReservationType: '',
    TipoEmpresaMarketplace: ''
})

export const initialDataToEdit: AppCRMTypes | undefined = {
    id: 0,
    empresaid: 0,
    appName: "",
    appRNC: "",
    clientName: "",
    appStatus: 0,
    creationDate: new Date(),
    updatedDate: new Date(),
    updated: false,
    isEneabled: false,
    appDetails: [],
    creator: {
        name: "",
        photo: ""
    },
    creatorId: 0,
    creatorName: "",
    creatorPhoto: "",
    responsible: {
        name: "",
        photo: ""
    },
    responsibleId: 0,
    responsibleName: "",
    responsiblePhoto: "",
    seller: {
        name: "",
        photo: "",
        SellerId: 0,
        CellType: 0,
        email: "",
        phone: ""
    },
    sellerName: "",
    sellerPhoto: "",
    sellerCellType: 0,
    sellerPhonenumber: "",
    empresaUserEmail: "",
    SellerId: 0,
    lastStausUpdatedDate: new Date(),
    prospectCode: "",
    internalCategory: 0,
    DaysSinceItsCreation: "",
    DaysSinceStatusChanged: "",
}
