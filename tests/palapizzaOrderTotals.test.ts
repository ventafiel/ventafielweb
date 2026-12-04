import assert from 'node:assert/strict'
import { test } from 'node:test'
import { amountToCents, buildQrOrder, calculateOrderTotals, formatOrderAmount, readProductTaxRate } from '../src/store/PalaPizzaEcommerce/orderTotals'
import { postOrderQr, OrderQrError } from '../src/libs/Ecommerce/OrdersQrRequest'
import type { PricedProduct } from '../src/store/PalaPizzaEcommerce/orderTotals'

const product = (changes: Partial<PricedProduct> = {}): PricedProduct => ({id: '25491', title: 'Pizza grande', price: 590, quantity: 1, itbis: 0.18, ...changes})

test('extrae el ITBIS incluido y suma propina al neto sin modificar el precio', () => {
    const item = product()
    const totals = calculateOrderTotals([item])
    assert.equal(totals.subTotal, 500)
    assert.equal(totals.itbis, 90)
    assert.equal(totals.propina, 50)
    assert.equal(totals.total, 640)
    assert.equal(item.price, 590)
    assert.deepEqual(totals.issues, [])
})

test('producto exento conserva el importe como subtotal y calcula el diez por ciento', () => {
    const totals = calculateOrderTotals([product({price: 100, itbis: 0})])
    assert.equal(totals.subTotal, 100)
    assert.equal(totals.itbis, 0)
    assert.equal(totals.propina, 10)
    assert.equal(totals.total, 110)
})

test('reproduce exactamente el ejemplo mixto y el DTO del documento', () => {
    const items = [product({quantity: 2}), product({id: '29178', title: 'Refresco', price: 118}), product({id: '25492', title: 'Producto exento', price: 100, itbis: 0})]
    const totals = calculateOrderTotals(items)
    assert.equal(totals.amount, 1398)
    assert.equal(totals.subTotal, 1200)
    assert.equal(totals.itbis, 198)
    assert.equal(totals.propina, 120)
    assert.equal(totals.total, 1518)
    assert.deepEqual(buildQrOrder(items, 477), {
        empresaid: 477, rnc: '', subtotal: 1200, itbis: 198, itbisley: 120, total: 1518,
        products: [
            {productid: 25491, itbis: 90, price: 590, qty: 2, productname: 'Pizza grande'},
            {productid: 29178, itbis: 18, price: 118, qty: 1, productname: 'Refresco'},
            {productid: 25492, itbis: 0, price: 100, qty: 1, productname: 'Producto exento'}
        ]
    })
})

test('recalcula al aumentar, disminuir y eliminar unidades', () => {
    assert.equal(calculateOrderTotals([product({quantity: 3})]).total, 1920)
    assert.equal(calculateOrderTotals([product({quantity: 2})]).total, 1280)
    assert.equal(calculateOrderTotals([product()]).total, 640)
    const empty = calculateOrderTotals([])
    for (const key of ['subTotal', 'itbis', 'propina', 'total', 'quantity', 'amount'] as const) assert.equal(empty[key], 0)
})

test('calcula por linea con decimales y conserva el ITBIS unitario para el DTO', () => {
    const totals = calculateOrderTotals([product({price: 19.99, quantity: 3})])
    assert.equal(totals.amount, 59.97)
    assert.equal(totals.subTotal, 50.82)
    assert.equal(totals.itbis, 9.15)
    assert.equal(totals.propina, 5.08)
    assert.equal(totals.total, 65.05)
    assert.equal(totals.lines[0].unitItbis, 3.05)
    const small = calculateOrderTotals([product({price: 0.05, quantity: 3})])
    assert.equal(small.itbis, 0.02)
    assert.equal(small.lines[0].unitItbis, 0.01)
})

test('no vuelve a calcular la propina sobre el agregado ni sobre el total con impuestos', () => {
    const totals = calculateOrderTotals([product({price: 0.05, itbis: 0}), product({id: '2', price: 0.05, itbis: 0})])
    assert.equal(totals.subTotal, 0.1)
    assert.equal(totals.propina, 0.02)
    assert.equal(totals.total, 0.12)
})

test('redondeo decimal estable y formato dominicano de dos decimales', () => {
    assert.equal(amountToCents(1.005), 101)
    assert.equal(amountToCents(10.075), 1008)
    assert.equal(amountToCents(1e-7), 0)
    assert.equal(formatOrderAmount(1200), 'RD$1,200.00')
    assert.throws(() => amountToCents(Infinity))
    assert.throws(() => amountToCents(-1))
})

test('no inventa impuestos si faltan datos fiscales ni acepta tasas desconocidas', () => {
    for (const itbis of [undefined, null, 0.15]) {
        assert.equal(calculateOrderTotals([product({itbis})]).issues.length, 1)
        assert.throws(() => buildQrOrder([product({itbis})], 477), /informacion fiscal/)
    }
    assert.equal(readProductTaxRate(0.18), 0.18)
    assert.equal(readProductTaxRate(18), 0.18)
    assert.equal(readProductTaxRate('0.18'), 0.18)
    assert.equal(readProductTaxRate(0), 0)
    assert.equal(readProductTaxRate(false), null)
})

test('DTO mantiene los campos exactos, IDs dinamicos, numericos y RNC del cliente', () => {
    const body = buildQrOrder([product({id: 'pizza:config', sourceProductId: '29178', price: 850})], 466, ' 123456789 ')
    assert.equal(body.empresaid, 466)
    assert.equal(body.rnc, '123456789')
    assert.equal(body.products[0].productid, 29178)
    assert.deepEqual(Object.keys(body).sort(), ['empresaid', 'rnc', 'subtotal', 'itbis', 'itbisley', 'total', 'products'].sort())
    assert.deepEqual(Object.keys(body.products[0]).sort(), ['productid', 'itbis', 'price', 'qty', 'productname'].sort())
    for (const key of ['productid', 'itbis', 'price', 'qty'] as const) assert.equal(typeof body.products[0][key], 'number')
    assert.throws(() => buildQrOrder([product({id: 'pizza:config'})], 466), /ID de producto/)
    assert.throws(() => buildQrOrder([], 466), /vacio/)
    assert.throws(() => buildQrOrder([product()], 0), /sucursal/)
    assert.throws(() => buildQrOrder([product({quantity: 0})], 466), /Cantidad/)
})

test('POST envia piso y mesa en la URL, DTO exacto y acepta 200 OK de texto', async () => {
    const previous = globalThis.fetch
    const body = buildQrOrder([product()], 466)
    let calls = 0
    globalThis.fetch = (async (url: string | URL | Request, options?: RequestInit) => {
        calls++
        const target = new URL(String(url))
        assert.equal(target.pathname, '/api/Ecommerce/Ordenes/PostOrderQr')
        assert.equal(target.search, '?floorId=2&table_number=2')
        assert.equal(options?.method, 'POST')
        assert.deepEqual(JSON.parse(String(options?.body)), body)
        assert.equal((options?.headers as Record<string, string>)['Content-Type'], 'application/json')
        assert(!('floorId' in JSON.parse(String(options?.body))))

        return new Response('OK', {status: 200})
    }) as typeof fetch
    try {
        assert.equal(await postOrderQr(body, 2, 2), 'OK')
        assert.equal(calls, 1)
    } finally { globalThis.fetch = previous }
})

test('400 conserva el mensaje del backend y no reintenta automaticamente', async () => {
    const previous = globalThis.fetch
    let calls = 0
    globalThis.fetch = (async () => { calls++;

        return new Response(JSON.stringify({message: 'Los montos no coinciden'}), {status: 400})
    }) as typeof fetch
    try {
        await assert.rejects(postOrderQr(buildQrOrder([product()], 477), 67, 1), error => error instanceof OrderQrError && error.status === 400 && error.message === 'Los montos no coinciden')
        assert.equal(calls, 1)
        await assert.rejects(postOrderQr(buildQrOrder([product()], 477), -1, 1), /piso o mesa/)
        assert.equal(calls, 1)
    } finally { globalThis.fetch = previous }
})

test('error de red no se convierte en confirmacion ni genera reintentos', async () => {
    const previous = globalThis.fetch
    let calls = 0
    globalThis.fetch = (async () => { calls++; throw new Error('Network error') }) as typeof fetch
    try {
        await assert.rejects(postOrderQr(buildQrOrder([product()], 477), 67, 1), /Network error/)
        assert.equal(calls, 1)
    } finally { globalThis.fetch = previous }
})


test('bloquea el caso no representable por el indicador product.itbis > 0 del backend', () => {
    const small = product({price: 0.01, quantity: 100})
    const totals = calculateOrderTotals([small])
    assert.equal(totals.itbis, 0.15)
    assert.equal(totals.lines[0].unitItbis, 0)
    assert(totals.issues.some(issue => issue.includes('se redondea a cero')))
    assert.throws(() => buildQrOrder([small], 466), /no permite identificarlo como gravado/)
})

test('actualizar datos fiscales de carritos anteriores no cambia precios ni cantidades', async () => {
    const values = new Map<string, string>()
    Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => {values.set(key, value)},
        removeItem: (key: string) => {values.delete(key)}
    }})
    const {useStoreEcommerce} = await import('../src/store/PalaPizzaEcommerce/EcommerceStore')
    useStoreEcommerce.getState().removeCartCompleted()
    useStoreEcommerce.getState().addProductToCart({id: '25491', title: 'Pizza', price: 590, quantity: 1, img: '', description: ''}, 2)
    assert.equal(calculateOrderTotals(useStoreEcommerce.getState().contentsCart).issues.length, 1)
    useStoreEcommerce.getState().updateProductTaxRates({'25491': 0.18})
    const totals = calculateOrderTotals(useStoreEcommerce.getState().contentsCart)
    assert.equal(totals.total, 1280)
    assert.equal(totals.issues.length, 0)
    assert.equal(useStoreEcommerce.getState().contentsCart[0].price, 590)
    assert.equal(useStoreEcommerce.getState().contentsCart[0].quantity, 2)
    assert.equal(useStoreEcommerce.getState().subTotalCart, 1180)
    useStoreEcommerce.getState().removeQuantityFromCart('25491')
    assert.equal(calculateOrderTotals(useStoreEcommerce.getState().contentsCart).total, 640)
    useStoreEcommerce.getState().removeProductFromCart('25491')
    assert.equal(calculateOrderTotals(useStoreEcommerce.getState().contentsCart).total, 0)
})
