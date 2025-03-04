'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'

const Reportesdeconsumo = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/Reportes'))
const CalificacionServicio = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/CalificacionServicio'))

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
    ReportesConsumo: <Reportesdeconsumo />,
    CalificacionServicio: <CalificacionServicio />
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
