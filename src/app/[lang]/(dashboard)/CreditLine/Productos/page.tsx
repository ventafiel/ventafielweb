'use client'

import ProducTable from '@/components/LineaDeCredito/Provedor/ProductosNCF/ProducTable'
import { useCreditLineProductos } from '@/hooks/useCreditLineProductos'

export default function CreditLineProductos() {
	const {
		productosData,
		emptyMessage,
		sucursalOptions,
		selectedRnc,
		handleSucursalChange,
		refreshProductos
	} = useCreditLineProductos()

	return (
		<ProducTable
			productosData={productosData}
			rnc={selectedRnc}
			onRefresh={refreshProductos}
			sucursalOptions={sucursalOptions}
			selectedRnc={selectedRnc}
			onSucursalChange={handleSucursalChange}
			emptyMessage={emptyMessage}
		/>
	)
}
