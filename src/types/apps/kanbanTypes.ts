export type TaskType = {
  id: number
  title: string
  description?: string
  PlanPrice?: number
  badgeText?: string[]
  attachments?: number
  comments?: number
  assigned?: { src: string; name: string }[]
  image?: string
  dueDate?: Date
  phaseId?: number
  appStatus?: number
}

export type ColumnType = {
  id: number
  title: string
  taskIds: number[]
  color?: "primary" | "secondary" | "error" | "warning" | "info" | "success"
  icon?: string
}

export type KanbanType = {
  columns: ColumnType[]
  tasks: TaskType[]
  currentTaskId?: number
}


export type NegotiationType = {

  "dealsId": number,
  "cod_Vendor": null,
  "phaseDescription": null,
  "dealDescription": string,
  "phaseId": number,
  "typeUser": string,
  "contactName": string,
  "phaseName": null,
  "customerName": null,
  "contactCustomerName": string,
  "companyName": string,
  "customerCode": null,
  "contactDocument": string,
  "vatRegistrationNumberContact": string,
  "vatRegistrationNumberCustomer": null,
  "addressCustomer": null,
  "address2Customer": null,
  "cityCustomer": null,
  "addressContact": string,
  "address2Contact": string,
  "cityContact": string,
  "accountReceivableExecCustomer": null,
  "customerServiceExecCustomer": null,
  "customerServiceExecContact": number,
  "customerEmail": null,
  "contactEmail": string,
  "customerPhone": null,
  "contactPhone": string,
  "productID": number,
  "productName": string,
  "unitPrice": number,
  "quantity": number,
  "totalAmount": number,
  "currencyID": number,
  "initialDate": string,
  "daysLate": number,
  "finalDate": string,
  "lastUpdatedAt": string,
  "dayOnPhase": number,
  "sellerId": number,
  "calendarId": null,
  "salesPersonName": string,
  "salesPersonPhoto": string,
  "createdBy": number,
  "createdPersonName": string,
  "createdPersonPhoto": string,
  "supportSellerId": number,
  "supportSellerName": string,
  "supportSellerPhoto": string,
  "reason": null,
  "question1": null,
  "question2": null,
  "companyID": string,
  "clasificacion": string,
  "january": null,
  "february": null,
  "march": null,
  "april": null,
  "may": null,
  "june": null,
  "july": null,
  "august": null,
  "september": null,
  "october": null,
  "november": null,
  "december": null,
  "total": null,
  "navSalesPerson": boolean
  "appStatusProspect": number
}
