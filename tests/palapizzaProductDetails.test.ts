import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import * as ts from 'typescript'
import * as React from 'react'
import {
    configuration, configurationId, groupDisplayName, optionDisplayName, initialSelections, orderedGroups, unitPrice, visibleGroups
} from '../src/libs/ShoppingApi/ProductDetails'
import type { DetailGroup, DetailOption, ProductDetailsResponse } from '../src/libs/ShoppingApi/ProductDetails'

const option = (id: number, name: string, price: number): DetailOption => ({
    id: 0, product_id: id, product_name: name, combo_item_id: id, combo_id: 0, lst_price: 1, extra_price: price
})
const group = (id: number, name: string, segmento: number, ingredientes: DetailOption[]): DetailGroup => ({
    id, name, segmento, base_price: 0, ingredientes
})
const groups = [
    group(48, 'Ingrediente Mitad Mediano Incluido (1) app', 0, [option(25953, 'Mas Mitad Aceitunas negras Med', 0)]),
    group(71, 'Ingrediente Mitad Mediano Incluido (2) app', 0, [option(25958, 'Mas Mitad Cebolla Med', 0)]),
    group(277, 'Tamaño queso app', 1, [option(29177, 'Mediana Q prueba', 850), option(29179, 'Mediana Q prueba', 1075), option(29456, 'Personal Queso', 415)]),
    group(280, 'Ingrediente Personal Adicional app', 4, [option(25891, 'Mas Aceitunas Negras Per', 75)]),
    group(281, 'Ingrediente Med Adicional app', 2, [option(25894, 'Mas Aceitunas negras Med', 105)]),
    group(286, 'Ingrediente Mitad Med Adicional (1) app', 4, [option(25953, 'Mas Mitad Aceitunas negras Med', 52.5)]),
    group(291, 'Ingrediente Mitad Med Adicional (2) app', 4, [option(25953, 'Mas Mitad Aceitunas negras Med', 52.5)]),
    group(292, 'Ingrediente Personal Incluido app', 0, [option(25891, 'Mas Aceitunas Negras Per', 0)]),
    group(293, 'Ingrediente Mediano Incluido app', 0, [option(25894, 'Mas Aceitunas negras Med', 0)]),
    group(307, 'Preparacion app', 3, [option(29201, 'Completa', 0), option(29202, 'Mitad y Mitad', 0)])
]

test('clasifica tamaños, preparación y grupos por nombre, sin usar lst_price como precio', () => {
    const initial = initialSelections(groups)
    assert.deepEqual(initial, {277: [29177], 307: [29201]})
    assert.deepEqual(visibleGroups(groups, initial).map(item => item.id), [277, 281, 293, 307])
    assert.equal(unitPrice(0, groups, initial), 850)
    assert.equal(unitPrice(0, groups, {...initial, 277: [29179]}), 1075)
})

test('solo muestra los grupos correspondientes al tamaño elegido', () => {
    const personal = {...initialSelections(groups), 277: [29456], 281: [25894]}
    assert.deepEqual(visibleGroups(groups, personal).map(item => item.id), [277, 280, 292, 307])
    assert.equal(unitPrice(0, groups, personal), 415)
    assert.equal(unitPrice(0, groups, {...personal, 280: [25891]}), 490)
})

test('mitades 1 y 2 se guardan y cobran por separado incluso con el mismo product_id', () => {
    const selected = {...initialSelections(groups), 307: [29202], 48: [25953], 71: [25958], 286: [25953], 291: [25953], 281: [25894]}
    assert.deepEqual(visibleGroups(groups, selected).map(item => item.id), [48, 71, 277, 286, 291, 307])
    assert.equal(unitPrice(0, groups, selected), 955)
    const config = configuration(groups, selected)
    assert.equal(config.find(item => item.groupId === 286)?.options[0].extra_price, 52.5)
    assert.equal(config.find(item => item.groupId === 291)?.options[0].extra_price, 52.5)
    assert(!config.some(item => item.groupId === 281))
})

test('no reutiliza precios ni opciones de mitades al volver a completa', () => {
    const selected = {...initialSelections(groups), 286: [25953], 291: [25953]}
    assert.equal(unitPrice(0, groups, selected), 850)
    assert.equal(configurationId('29178', groups, selected), configurationId('29178', groups, initialSelections(groups)))
})

test('no inventa secciones ni opciones en productos simples y soporta listas vacías', () => {
    const response: ProductDetailsResponse = { infoProduct: {id: 1, nombre: 'Agua', precio: 50}, product: null }
    assert.deepEqual(orderedGroups(response), [])
    assert.deepEqual(initialSelections([]), {})
    assert.deepEqual(configuration([], {}), [])
    assert.equal(unitPrice(50, [], {}), 50)
    assert.equal(configurationId('1', [], {}), '1')
    assert.deepEqual(orderedGroups({...response, product: {sizes: [group(1, 'Sin opciones', 1, [])]}}), [])
})

test('configuraciones diferentes con el mismo precio tienen identidades distintas', () => {
    const base = {...initialSelections(groups), 307: [29202]}
    const left = {...base, 286: [25953]}
    const right = {...base, 291: [25953]}
    assert.equal(unitPrice(0, groups, left), unitPrice(0, groups, right))
    assert.notEqual(configurationId('29178', groups, left), configurationId('29178', groups, right))
})

test('suma base del producto, base del grupo y precio de cada adicional sin redondear mitades', () => {
    const extras = [{...group(9, 'Adicionales', 4, [option(1, 'A', 52.5), option(2, 'B', 67.5)]), base_price: 10}]
    assert.equal(unitPrice(100, extras, {9: [1, 2]}), 230)
    assert.equal(unitPrice(100, extras, {}), 100)
})


test('el carrito mantiene separadas configuraciones al mismo precio y calcula cantidades y total', async () => {
    const values = new Map<string, string>()
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => { values.set(key, value) },
        removeItem: (key: string) => { values.delete(key) }
    }})
    const { useStoreEcommerce } = await import('../src/store/PalaPizzaEcommerce/EcommerceStore')
    const first = {id: 'pizza:left', title: 'Pizza', description: '', img: '', price: 902.5, quantity: 1}
    const second = {...first, id: 'pizza:right'}
    useStoreEcommerce.getState().removeCartCompleted()
    useStoreEcommerce.getState().addProductToCart(first, 2)
    useStoreEcommerce.getState().addProductToCart(second)
    assert.equal(useStoreEcommerce.getState().contentsCart.length, 2)
    assert.equal(useStoreEcommerce.getState().totalCartItems, 3)
    assert.equal(useStoreEcommerce.getState().subTotalCart, 2707.5)
    useStoreEcommerce.getState().increaseQuantityInCart(second.id)
    assert.equal(useStoreEcommerce.getState().contentsCart[0].quantity, 2)
    assert.equal(useStoreEcommerce.getState().contentsCart[1].quantity, 2)
    useStoreEcommerce.getState().removeQuantityFromCart(first.id)
    assert.equal(useStoreEcommerce.getState().contentsCart[0].quantity, 1)
    useStoreEcommerce.getState().removeProductFromCart(second.id)
    assert.equal(useStoreEcommerce.getState().contentsCart.length, 1)
    assert.equal(useStoreEcommerce.getState().subTotalCart, 902.5)
    useStoreEcommerce.getState().removeProductFromCart('missing')
    useStoreEcommerce.getState().addProductToCart(first, 0)
    assert.equal(useStoreEcommerce.getState().totalCartItems, 1)
})


test('la tarjeta abre detalle para combos, agrega los demas y conserva los parametros de mesa', () => {
    const source = readFileSync('src/components/PalapizzaEcommerce/ProductsCard.tsx', 'utf8')
    const output = ts.transpileModule(source, {compilerOptions: {jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, esModuleInterop: true}}).outputText
    const pushes: string[] = []
    const added: unknown[] = []
    const state = {contentsCart: [], addProductToCart: (item: unknown) => added.push(item)}
    const exports: any = {}
    const context = {exports, require: (name: string) => {
        if (name === 'react') return React
        if (name.includes('orderTotals')) return {formatOrderAmount: (value: number) => `RD$${value.toFixed(2)}`}
        if (name === 'next/navigation') return {
            useRouter: () => ({push: (path: string) => pushes.push(path)}),
            usePathname: () => '/es/palapizza-ecommerce',
            useSearchParams: () => new URLSearchParams('posconfig_id=466&floor_id=67&table_number=1')
        }
        if (name.includes('EcommerceStore')) return {useStoreEcommerce: (selector: (value: typeof state) => unknown) => selector(state)}
        throw new Error('Unexpected import: ' + name)
    }}
    vm.runInNewContext(output, context)
    const find = (node: any, label: string): any => {
        if (!node || typeof node !== 'object') return undefined
        if (node.props?.['aria-label'] === label) return node
        for (const child of React.Children.toArray(node.props?.children)) {
            const found = find(child, label)
            if (found) return found
        }

        return undefined
    }
    const product = {id: '29178', title: 'Pizza', description: '', price: 850, quantity: 1, img: '', type: 'combo'}
    const combo = exports.default({product})
    find(combo, 'Agregar Pizza').props.onClick({stopPropagation() {}})
    assert.equal(added.length, 0)
    assert.equal(pushes[0], '/es/palapizza-ecommerce/product-detail/29178?posconfig_id=466&floor_id=67&table_number=1')
    const simple = exports.default({product: {...product, id: '20', type: 'consu'}})
    find(simple, 'Agregar Pizza').props.onClick({stopPropagation() {}})
    assert.equal(added.length, 1)
    assert.equal(pushes.length, 1)
    simple.props.onClick()
    assert.equal(pushes.length, 2)
    assert(pushes[1].includes('/product-detail/20?'))
})

test('endpoint de detalles usa la sucursal y producto, sin token, y propaga errores HTTP', async () => {
    const source = readFileSync('src/libs/ShoppingApi/ProductosRequest.js', 'utf8')
    const fn = source.slice(source.indexOf('export const GetProductsDetailsApp'), source.indexOf('export const GetProductsApp')).replace('export const', 'const')
    const calls: any[] = []
    const controller = new AbortController()
    const response = {infoProduct: {id: 29178, nombre: 'Pizza', precio: 0}, product: {sizes: []}}
    const context = vm.createContext({URLSearchParams, Ecommerce: 'https://example.test/api', fetch: async (url: string, options: unknown) => {
        calls.push({url, options})

        return {ok: true, json: async () => response}
    }, signal: controller.signal})
    const result = await vm.runInContext(fn + '; GetProductsDetailsApp({empresaid:466,productoId:29178},{signal})', context)
    assert.equal(result, response)
    assert.equal(calls[0].url, 'https://example.test/api/Products/GetPrudctsDetailsApp?empresaid=466&productoId=29178')
    assert.equal(calls[0].options.headers.Authorization, undefined)
    assert.equal(calls[0].options.signal, controller.signal)
    context.fetch = async () => ({ok: false, status: 500}) as any
    await assert.rejects(vm.runInContext('GetProductsDetailsApp({empresaid:466,productoId:29178})', context), /HTTP 500/)
})


test('nombres visibles limpios sin alterar IDs, precios ni nombres originales', () => {
    assert.equal(optionDisplayName('Mas Aceitunas negras Med', 'extra'), 'Aceitunas negras')
    assert.equal(optionDisplayName('Mas Mitad Cebolla Gde', 'ingredient'), 'Cebolla')
    assert.equal(optionDisplayName('  MAS   Hongos Pzta app ', 'extra'), 'Hongos')
    assert.equal(optionDisplayName('Mediana Q prueba', 'size'), 'Mediana')
    assert.equal(optionDisplayName('Pizzotta Q prueb', 'size'), 'Pizzotta')
    assert.equal(optionDisplayName('Personal Queso', 'size'), 'Personal')
    assert.equal(optionDisplayName('Grande Q prueba', 'size'), 'Grande')
    assert.equal(optionDisplayName('Extra salsa pizza Med', 'extra'), 'Extra salsa pizza')
    assert.equal(optionDisplayName('Tomates medianos', 'extra'), 'Tomates medianos')
    assert.equal(optionDisplayName('Familiar especial', 'size'), 'Familiar especial')
    assert.equal(optionDisplayName('Mitad y Mitad', 'preparation'), 'Mitad y Mitad')
    const ingredient = groups[0].ingredientes[0]
    const before = JSON.stringify(ingredient)
    optionDisplayName(ingredient.product_name, 'ingredient')
    assert.equal(JSON.stringify(ingredient), before)
    assert.equal(groupDisplayName(groups[0]), 'Ingredientes incluidos \u00b7 Mediana \u00b7 Selecci\u00f3n 1')
})
