'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'

const Reportesdeconsumo = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/Reportes'))
const ResumenConsumos = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/ResumenConsumos'))
const CalificacionServicio = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/CalificacionServicio'))
const ConsumoGPS = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ConsumoGPS'))

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
    ReportesConsumo: <Reportesdeconsumo />,
    ResumenConsumos: <ResumenConsumos />,
    CalificacionServicio: <CalificacionServicio />,
    ConsumoGPS: <ConsumoGPS />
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
