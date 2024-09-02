export type PayPalResponse = {
  id: string
  intent: string
  status: string
  create_time: string
  update_time: string
  payer: {
    address: {
      country_code: string
    }
    email_address: string
    name: {
      given_name: string
      surname: string
    }
    payer_id: string
  }
  purchase_units: Array<{
    reference_id: string
    amount: {
      currency_code: string
      value: string
    }
    payee: {
      email_address: string
      merchant_id: string
    }
    description: string
    items: Array<{
      name: string
      unit_amount: {
        currency_code: string
        value: string
      }
      quantity: string
      sku: string
    }>
  }>
  links: Array<{
    href: string
    rel: string
    method: string
  }>
}
