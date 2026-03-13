'use client'

import { useEffect, useState } from 'react'

import ProducTable from '@/components/LineaDeCredito/Provedor/ProductosNCF/ProducTable'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetProductosNcfMovil } from '@/libs/CreditcLine/ProductoNcfMovilRequest'
import type { ProductsTypes } from '@/types/apps/Comprobantes/ProductsTypes'

export default function CreditLineProductos() {
	const values = JSON.parse(localStorage.getItem('Values') || '{}')
	const requestData = UseFidelizacionHook(GetProductosNcfMovil, values?.rnc)

	const [productosData, setProductosData] = useState<ProductsTypes[]>([])

	useEffect(() => {
		if (Array.isArray(requestData.data)) {
			setProductosData(requestData.data as ProductsTypes[])
		}
	}, [requestData.data])


    
	return <ProducTable productosData={productosData} rnc={values?.rnc} onRefresh={requestData.refresh} />
}
