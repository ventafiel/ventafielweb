import assert from 'node:assert/strict'
import { test } from 'node:test'
import { API_CACHE_TTL, cachedEcommerceRequest, qrCacheContext, useEcommerceApiCache } from '../src/store/PalaPizzaEcommerce/ApiCacheStore'

const qr = 'posconfig_id=491&floor_id=67&table_number=1'
const reset = () => useEcommerceApiCache.setState({qrContext: null, entries: {}, generation: 0, revision: 0})

test('cachea las cuatro respuestas con fecha de consulta y vencimiento de cinco minutos', async () => {
    reset()
    for (const resource of ['sucursales', 'banners', 'categorias', 'productos'] as const) {
        let calls = 0
        const data = [{id: 1}]
        const loader = async () => { calls++;

            return data
        }
        assert.equal(await cachedEcommerceRequest(qr, resource, {id: 1}, loader), data)
        assert.equal(await cachedEcommerceRequest(qr, resource, {id: 1}, loader), data)
        assert.equal(calls, 1)
    }
    const entries = Object.values(useEcommerceApiCache.getState().entries)
    assert.equal(entries.length, 4)
    for (const entry of entries) assert.equal(entry.expiresAt - entry.fetchedAt, API_CACHE_TTL)
})

test('consulta la API exactamente al vencer y no reinicia el plazo al leer la cache', async () => {
    reset()
    const originalNow = Date.now
    let now = 1000
    Date.now = () => now
    let calls = 0
    const loader = async () => [{id: ++calls}]
    try {
        await cachedEcommerceRequest(qr, 'productos', {categoriaId: 1}, loader)
        now += API_CACHE_TTL - 1
        assert.equal((await cachedEcommerceRequest(qr, 'productos', {categoriaId: 1}, loader))[0].id, 1)
        now++
        assert.equal((await cachedEcommerceRequest(qr, 'productos', {categoriaId: 1}, loader))[0].id, 2)
        assert.equal(calls, 2)
    } finally { Date.now = originalNow }
})

test('cada categoria tiene su propia respuesta y deduplica consultas simultaneas', async () => {
    reset()
    let calls = 0
    const loader = async () => [{id: ++calls}]
    const [one, duplicate] = await Promise.all([
        cachedEcommerceRequest(qr, 'productos', {categoriaId: 1, sucursalId: 491}, loader),
        cachedEcommerceRequest(qr, 'productos', {sucursalId: 491, categoriaId: 1}, loader)
    ])
    assert.equal(one, duplicate)
    assert.equal(calls, 1)
    await cachedEcommerceRequest(qr, 'productos', {categoriaId: 2, sucursalId: 491}, loader)
    assert.equal(calls, 2)
    assert.equal((await cachedEcommerceRequest(qr, 'productos', {categoriaId: 1, sucursalId: 491}, loader))[0].id, 1)
})

test('un QR diferente descarta las cuatro respuestas incluso si solo cambia la mesa', async () => {
    reset()
    let calls = 0
    const loader = async () => [{id: ++calls}]
    await cachedEcommerceRequest(qr, 'sucursales', {empresaid: 1339}, loader)
    await cachedEcommerceRequest(qr, 'categorias', {EmpresaId: 491}, loader)
    await cachedEcommerceRequest(qr.replace('table_number=1', 'table_number=2'), 'sucursales', {empresaid: 1339}, loader)
    assert.equal(calls, 3)
    assert.equal(Object.keys(useEcommerceApiCache.getState().entries).length, 1)
    await cachedEcommerceRequest(qr, 'sucursales', {empresaid: 1339}, loader)
    assert.equal(calls, 4)
})

test('el orden de los parametros del mismo QR no invalida la cache', () => {
    assert.equal(qrCacheContext(qr), qrCacheContext('table_number=1&floor_id=67&posconfig_id=491'))
})

test('una consulta anterior no puede sobrescribir los datos de un nuevo QR', async () => {
    reset()
    let resolveOld!: (value: {id: number}[]) => void
    const old = cachedEcommerceRequest(qr, 'sucursales', {empresaid: 1339}, () => new Promise<{id: number}[]>(resolve => {resolveOld = resolve}))
    await Promise.resolve()
    const newQr = qr.replace('491', '480')
    await cachedEcommerceRequest(newQr, 'sucursales', {empresaid: 1339}, async () => [{id: 480}])
    resolveOld([{id: 491}])
    await old
    assert.equal(useEcommerceApiCache.getState().qrContext, newQr)
    assert.deepEqual(Object.values(useEcommerceApiCache.getState().entries)[0].data, [{id: 480}])
})

test('no guarda errores ni respuestas invalidas; permite reintentar y cachear listas vacias', async () => {
    reset()
    await assert.rejects(cachedEcommerceRequest(qr, 'productos', {}, async () => {throw new Error('HTTP 500')}), /500/)
    await assert.rejects(cachedEcommerceRequest(qr, 'productos', {}, async () => ({error: true})), /no valida/)
    assert.equal(Object.keys(useEcommerceApiCache.getState().entries).length, 0)
    assert.deepEqual(await cachedEcommerceRequest(qr, 'productos', {}, async () => []), [])
    assert.equal(Object.keys(useEcommerceApiCache.getState().entries).length, 1)
})

test('expirar respuestas renueva la revision para refrescar la pantalla abierta', async () => {
    reset()
    await cachedEcommerceRequest(qr, 'banners', {}, async () => ({data: []}))
    const state = useEcommerceApiCache.getState()
    const expiry = Object.values(state.entries)[0].expiresAt
    state.expire(qr, expiry)
    assert.equal(Object.keys(useEcommerceApiCache.getState().entries).length, 0)
    assert.equal(useEcommerceApiCache.getState().revision, state.revision + 1)
})


test('restaura los datos y su vencimiento desde la sesion sin consultar la API', async () => {
    const values = new Map<string, string>()
    Object.defineProperty(globalThis, 'sessionStorage', {configurable: true, value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => { values.set(key, value) },
        removeItem: (key: string) => { values.delete(key) }
    }})
    try {
        reset()
        await cachedEcommerceRequest(qr, 'sucursales', {empresaid: 1339}, async () => [{id: 491}])
        const snapshot = values.get('palapizza-api-cache-v1')!
        const expiry = Object.values(useEcommerceApiCache.getState().entries)[0].expiresAt
        reset()
        values.set('palapizza-api-cache-v1', snapshot)
        await useEcommerceApiCache.persist.rehydrate()
        let calls = 0
        const data = await cachedEcommerceRequest(qr, 'sucursales', {empresaid: 1339}, async () => { calls++;

            return []
        })
        assert.deepEqual(data, [{id: 491}])
        assert.equal(calls, 0)
        assert.equal(Object.values(useEcommerceApiCache.getState().entries)[0].expiresAt, expiry)
    } finally { Reflect.deleteProperty(globalThis, 'sessionStorage') }
})

test('si el navegador bloquea guardar datos la consulta y la cache en memoria siguen funcionando', async () => {
    Object.defineProperty(globalThis, 'sessionStorage', {configurable: true, value: {
        getItem: () => { throw new Error('blocked') },
        setItem: () => { throw new Error('quota') },
        removeItem: () => { throw new Error('blocked') }
    }})
    try {
        reset()
        let calls = 0
        const loader = async () => { calls++;

            return [{id: 1}]
        }
        await cachedEcommerceRequest(qr, 'productos', {}, loader)
        await cachedEcommerceRequest(qr, 'productos', {}, loader)
        assert.equal(calls, 1)
    } finally { Reflect.deleteProperty(globalThis, 'sessionStorage') }
})
