import { useCallback, useEffect, useState } from 'react'

import { GetProductosNcfMovil, GetSucursalesNCFMovil } from '@/libs/CreditcLine/ProductoNcfMovilRequest'
import type { ProductsTypes } from '@/types/apps/Comprobantes/ProductsTypes'

export type SucursalOption = {
  rnc: string
  nombre: string
}

const DEFAULT_EMPTY_MESSAGE = 'No hay productos para mostrar.'

const getNoProductsMessage = (response: unknown): string => {
  if (typeof response === 'string') {
    return response.trim()
  }

  if (response && typeof response === 'object') {
    const payload = response as Record<string, unknown>
    const rawMessage = payload.mensaje ?? payload.message ?? payload.Mensaje ?? payload.Message ?? payload.detail ?? payload.error

    if (typeof rawMessage === 'string') {
      return rawMessage.trim()
    }
  }

  return ''
}

const parseSucursales = (response: unknown, principalRnc: string, principalNombre: string): SucursalOption[] => {
  const options: SucursalOption[] = principalRnc ? [{ rnc: principalRnc, nombre: principalNombre }] : []

  if (Array.isArray(response)) {
    response.forEach(item => {
      const row = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
      const rnc = String(row.rnc ?? '').trim()
      const nombre = String(row.nombre ?? '').trim()

      if (rnc && nombre) {
        options.push({ rnc, nombre })
      }
    })
  }

  return Array.from(new Map(options.map(option => [`${option.rnc}::${option.nombre.toLowerCase()}`, option])).values())
}

export const useCreditLineProductos = () => {
  const [principalRnc, setPrincipalRnc] = useState('')
  const [principalNombre, setPrincipalNombre] = useState('Sucursal Principal')

  const [productosData, setProductosData] = useState<ProductsTypes[]>([])
  const [emptyMessage, setEmptyMessage] = useState(DEFAULT_EMPTY_MESSAGE)
  const [sucursalOptions, setSucursalOptions] = useState<SucursalOption[]>([])
  const [selectedRnc, setSelectedRnc] = useState('')

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const values = JSON.parse(localStorage.getItem('Values') || '{}') as Record<string, unknown>

    setPrincipalRnc(String(values?.rnc || ''))
    setPrincipalNombre(String(values?.nombreEmpresa || values?.empresa || values?.nombre || 'Sucursal Principal'))
  }, [])

  const fetchProductos = useCallback(async (rnc: string) => {
    const normalizedRnc = String(rnc || '').trim()

    setProductosData([])
    setEmptyMessage(DEFAULT_EMPTY_MESSAGE)

    if (!normalizedRnc) {
      return
    }

    try {
      const response = await GetProductosNcfMovil(normalizedRnc)
      const products = Array.isArray(response) ? (response as ProductsTypes[]) : []
      const apiNoProductsMessage = getNoProductsMessage(response)

      setProductosData(products)
      setEmptyMessage(products.length === 0 ? apiNoProductsMessage || DEFAULT_EMPTY_MESSAGE : '')
    } catch (error) {
      console.error('Error al obtener productos:', error)
      setProductosData([])
      setEmptyMessage(DEFAULT_EMPTY_MESSAGE)
    }
  }, [])

  useEffect(() => {
    if (!principalRnc) {
      setSucursalOptions([])
      setSelectedRnc('')
      setProductosData([])

      return
    }

    const loadInitialData = async () => {
      try {
        const sucursalesResponse = await GetSucursalesNCFMovil(principalRnc)

        setSucursalOptions(parseSucursales(sucursalesResponse, principalRnc, principalNombre))
        setSelectedRnc(principalRnc)
        void fetchProductos(principalRnc)
      } catch (error) {
        console.error('Error al cargar sucursales:', error)
        setSucursalOptions(principalRnc ? [{ rnc: principalRnc, nombre: principalNombre }] : [])
        setSelectedRnc(principalRnc)
        setProductosData([])
      }
    }

    void loadInitialData()
  }, [fetchProductos, principalNombre, principalRnc])

  const handleSucursalChange = useCallback(
    (rnc: string) => {
      const nextRnc = String(rnc || '').trim()

      setSelectedRnc(nextRnc)
      void fetchProductos(nextRnc)
    },
    [fetchProductos]
  )

  const refreshProductos = useCallback(async () => {
    await fetchProductos(selectedRnc)
  }, [fetchProductos, selectedRnc])

  return {
    productosData,
    emptyMessage,
    sucursalOptions,
    selectedRnc,
    handleSucursalChange,
    refreshProductos
  }
}
