'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'
import ReportePorTerminal from '@/components/LineaDeCredito/Provedor/Reportes/ReporteConsumoTerminal'


const Reportesdeconsumo = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/Reportes'))
const ReporteConsumoTerminal = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ReporteConsumoTerminal'))
const ResumenConsumos = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/ResumenConsumos'))
const CalificacionServicio = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/CalificacionServicio'))
const ReporteCierreDeTurno = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ReporteCierreDeTurno'))
const TarjetaRecargas = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/TarjetaRecargas'))
const ReporteRecargas = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ReporteRecargas'))
const ConsumoGPS = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ConsumoGPS'))


// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
    ReportesConsumo: <Reportesdeconsumo />,
    ReporteConsumoTerminal: <ReporteConsumoTerminal />,
    ReportePorTerminal: <ReportePorTerminal />,
    CalificacionServicio: <CalificacionServicio />,
    ReporteCierreDeTurno: <ReporteCierreDeTurno />,
    TarjetaRecargas: <TarjetaRecargas />,
    ResumenConsumos: <ResumenConsumos />,
    ReporteRecargas: <ReporteRecargas serverMode={'light'} />,
    ConsumoGPS: <ConsumoGPS />,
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
