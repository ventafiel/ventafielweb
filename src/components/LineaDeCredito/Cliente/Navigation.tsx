'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from '../Cliente/ButtonNavigation'

const RecargasPago = dynamic(() => import('@/components/LineaDeCredito/Cliente/RecargasPagos'))
const ReporteConsumo = dynamic(() => import('@/components/LineaDeCredito/Cliente/ReporteConsumo'))
const ResumenConsumo = dynamic(() => import('@/components/LineaDeCredito/Cliente/ResumenConsumo'))
const ConsumoTarjeta = dynamic(() => import('@/components/LineaDeCredito/Cliente/ConsumoTarjeta'))


// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
    RecargasPago: <RecargasPago />,
    ReporteConsumo: <ReporteConsumo />,
    ResumenConsumo: <ResumenConsumo />,
    ConsumoTarjeta: <ConsumoTarjeta />
})

const UserViewTab = () => {
    // Vars

    return (
        <div>
            <UserRight tabContentList={tabContentList()} />
        </div>
    )
}

export default UserViewTab
