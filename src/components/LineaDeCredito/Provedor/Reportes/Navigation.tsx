'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'

const Reportesdeconsumo = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/Reportes'))
const ReporteConsumoTerminal = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ReporteConsumoTerminal'))
const ResumenConsumos = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/ResumenConsumos'))
const CalificacionServicio = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/CalificacionServicio'))
const ConsumoGPS = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ConsumoGPS'))
const ReporteCierreDeTurno = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ReporteCierreDeTurno'))


// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
    ReportesConsumo: <Reportesdeconsumo />,
    ReporteConsumoTerminal: <ReporteConsumoTerminal />,
    CalificacionServicio: <CalificacionServicio />,
    ReporteCierreDeTurno: <ReporteCierreDeTurno />,
    ResumenConsumos: <ResumenConsumos />,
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
