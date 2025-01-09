export type AppCRMTypes = {
  id?: number
  appName?: string
  clientName?: string
  appStatus?: number
  creationDate?: Date
  updatedDate?: Date
  updated?: boolean
  isEneabled?: boolean
  appDetails?: Array<AppCRMDetailTypes>
  creator?: string
  creatorId?: number
  responsible?: string
  responsibleId?: number
  lastStausUpdatedDate?: Date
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
  store_to_be_Uploaded?: number
}
