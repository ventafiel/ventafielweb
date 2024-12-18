import { atomWithStorage } from 'jotai/utils'
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'

export const ProductsDataAtom = atomWithStorage<ProductosTypes2>('ProductsData', {
  id: 0,
  ID: 0,
  nombre: '',
  descripcion: '',

  categoryId: 0,
  iconCategoria: '',
  stock: '',
  sku: '',
  precio: 0,
  quantity: 0,
  estadoId: 0,
  code: '',
  empresaid: 0,
  isEnable: false,
  imageUrl: '',
  puntos: 0,
  puntosTotal: 0,

  itbis: 0,
  nombreCategoria: '',
  nombreEstados: '',
  Nombre: '',
  unidad_medida: '',
  imagenUrl: '',
  purchasePrice: 0,
  variantCategory: 0,
  productConfg: [],
  productConfgFood: []
})
