import paypal from '@paypal/checkout-server-sdk'
import { NextResponse } from 'next/server'
const clientId = 'AYe6pQ-D72JjaCMcf4n5r-kdWb4szdlKcXjjam2PH-6-VMGujFSsqxLHuvc2pUUh9_6vOHAKVo5rbGrJ'
const clientSecret = 'EBFNFO3La8GfpfGzz4JPreHRthkFLQarBJiT0mRv99zpLNhFOmklEhCuI1WEH7jFRbfQCvlTU38JQa_c'

// This sample uses SandboxEnvironment. In production, use LiveEnvironment
let environment = new paypal.core.SandboxEnvironment(clientId, clientSecret)
let client = new paypal.core.PayPalHttpClient(environment)

export async function POST(req: Request) {
  const facturas = await req.json()

  const total = facturas.reduce((acc, factura) => acc + factura.importRemain, 0)

  const itemsWithNames = facturas.map(item => ({
    name: item.invoiceNumber,
    unit_amount: {
      currency_code: 'USD',
      value: item.importRemain
    },
    quantity: '1'
  }))

  let request = new paypal.orders.OrdersCreateRequest()
  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: {
          currency_code: 'USD',
          value: total,
          breakdown: {
            item_total: {
              currency_code: 'USD',
              value: total
            }
          }
        },
        items: itemsWithNames
      }
    ]
  })

  const response = await client.execute(request)
  // post a rest api para guardar la transacion

  return NextResponse.json({
    result: response.result.id
  })
}
