import { core, orders } from '@paypal/checkout-server-sdk';
import { NextResponse } from 'next/server';

const clientId = 'Ac8b90ASPsBR0KYf';
const clientSecret = 'EEG7eYZh33s6hFeeOe';

// This sample uses SandboxEnvironment. In production, use LiveEnvironment
const environment = new core.SandboxEnvironment(clientId, clientSecret);
const client = new core.PayPalHttpClient(environment);

export async function POST(req: Request) {
  const facturas = await req.json();

  const total = facturas.reduce((acc: any, factura: any) => acc + factura.importIn, 0);
  
  const itemsWithNames = facturas.map((item: any) => ({
    name: item.invoiceNumber,
    unit_amount: {
      currency_code: 'USD',
      value: item.importRemain.toFixed(2) 
    },
    quantity: '1'
  }));

  const request = new orders.OrdersCreateRequest();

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
              value: '0.00' 
            }
          }
        },
        items: itemsWithNames
      }
    ]
  });

  // post a rest api para guardar la transaccion

try {
    const response = await client.execute(request);

 
    
    return NextResponse.json({ result: response.result.id });
  } catch (error) {

    let detalles = 'Error desconocido';

    if (error instanceof Error) {
      detalles = error.message;
    } else if (typeof error === 'string') {
      detalles = error;
    }

    return NextResponse.json(
      { error: 'Error al crear la orden en PayPal', detalles },
      { status: 500 }
    );
  }
}