export type CustomerResponse = {
  response: {
    customerId: number
    commerceCustomerId: string
    created: string
    owner: string
    firstName: string
    lastName: string
    email: string
    phoneNumber: string
    enabled: boolean
    shippingAdress: null | string
    billingAddress: {
      addressID: null | string
      addressType: null | string
      country: null | string
      state: null | string
      city: null | string
      addressDetail: null | string
      postalCode: null | string
    }
    additionalData: null | any
    paymentProfiles: {
      paymentProfileId: number
      paymentMediaId: number
      brand: string
      issuerBank: null | string
      type: null | string
      token: string
      expiration: string
      last4: number
      enabled: boolean
    }[]
    captureURL: string
    uniqueID: string
    url: string
    documentTypeId: number
    docNumber: string
  }
  errors: any[]
}
