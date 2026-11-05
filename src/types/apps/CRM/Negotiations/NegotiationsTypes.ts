
export type ClientsSlector = {
  customerCode?: string
  customerName?: string
}
export type ProspectSelector = {
  prospectCode?: string
  prospectName?: string
}
export type ContactsSelector = {
  customerCode?: string
  contactCode?: string
  contactName?: string
}
export type SellersSelector = {
  sellerCode?: string
  sellerName?: string
  sellerPhoto?: string
}
export type CustomerServiceSelector = {
  employeeId?: number
  customerServiceCode?: string
  customerServiceName?: string
  customerServicePhoto?: string
}

export type ProductSelector = {
  productCode?: string
  producName?: string
}
export type ServiceTypeSelector = {
  serviceTypeCode?: string
  serviceTypeName?: string
}
export type CurrencySelector = {
  currencyCode?: string
  currencyName?: string
}

export type PlansVentafielSelector = {
  planCode?: number
  planNames?: string
  planPrice?: number

}

export type NegotiationProspect = {
  prospectId: string
  prospectName: string
  contactCode: string
  contactName: string
  customServiceCode: string
  sellerId: number
  sucursalesAmount?: number
  
}

export type NegotiationClient = {
  ClienteId: string
  ClienteName: string
  contactCode: string
  contactName: string
  salesPersonName?: string
  customerService?: string
  clientCode?: string
  salesPersonCode?: string
}
