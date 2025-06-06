import { core, orders } from '@paypal/checkout-server-sdk';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { facturas, paypalClientKey, paypalSupplierKey } = await req.json();
 

  // Validación básica
  if (!paypalClientKey || !paypalSupplierKey) {
    return NextResponse.json(
      { error: 'Faltan credenciales de PayPal' },
      { status: 400 }
    );
  }

  if (!facturas || facturas.length === 0) {
    return NextResponse.json(
      { error: 'No hay facturas para procesar' },
      { status: 400 }
    );
  }

  
  const environment = new core.SandboxEnvironment(paypalClientKey, paypalSupplierKey);
  const client = new core.PayPalHttpClient(environment);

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

    console.error('Error PayPal:', error);

    return NextResponse.json(
      { error: 'Error al crear la orden en PayPal', detalles },
      { status: 500 }
    );
  }
}