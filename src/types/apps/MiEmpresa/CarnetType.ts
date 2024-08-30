export type CardnetType = {
  paymentProfiles: {
    brand: string
    enabled: boolean
    expiration: string
    issuerBank: string
    last4: number
    paymentMediaId: string
    paymentProfileId: number
    type: string
    token: string
    customerId: number
  }[]
  response: {
    customerId: number
    commerceCustomerId: string
    owner: string
    uniqueID: string
  }[]
  data: any
  name: any
  selected: boolean
  gridProps: any
  handleChange: any
  type: any
  color: any
}
