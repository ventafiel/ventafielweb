import paypal from '@paypal/checkout-server-sdk'
import { NextResponse } from 'next/server'

const clientId = 'AYe6pQ-D72JjaCMcf4n5r-kdWb4szdlKcXjjam2PH-6-VMGujFSsqxLHuvc2pUUh9_6vOHAKVo5rbGrJ'
const clientSecret = 'EBFNFO3La8GfpfGzz4JPreHRthkFLQarBJiT0mRv99zpLNhFOmklEhCuI1WEH7jFRbfQCvlTU38JQa_c'

// This sample uses SandboxEnvironment. In production, use LiveEnvironment
const environment = new paypal.core.SandboxEnvironment(clientId, clientSecret)
const client = new paypal.core.PayPalHttpClient(environment)

export async function POST(req: Request) {
  const facturas = await req.json()

  const total = facturas.reduce((acc: any, factura: any) => acc + factura.importRemain, 0)

  const itemsWithNames = facturas.map((item: any) => ({
    name: item.invoiceNumber,
    unit_amount: {
      currency_code: 'USD',
      value: item.importRemain
    },
    quantity: '1'
  }))

  const request = new paypal.orders.OrdersCreateRequest()

  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: {
          currency_code: 'USD',
          value: String(total),
          breakdown: {
            item_total: {
              currency_code: 'USD',
              value: String(total)
            },
            discount: {
              currency_code: 'USD',
              value: '0.00'
            },
            handling: {
              currency_code: 'USD',
              value: '0.00'
            },
            insurance: {
              currency_code: 'USD',
              value: '0.00'
            },
            shipping: {
              currency_code: 'USD',
              value: '0.00'
            },
            shipping_discount: {
              currency_code: 'USD',
              value: '0.00'
            },
            tax_total: {
              currency_code: 'USD',
              value: '0.00' // Ajusta esto según sea necesario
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
