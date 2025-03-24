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
const ReporteRecargas = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ReporteRecargas'))
const ConsumoGPS = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/ConsumoGPS'))
const TarjetabienteCliente = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/TarjetabienteCliente'))
const GrupoTarjetaCliente = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/GrupoTarjetaCliente'))
const SubGrupoTarjetaCliente = dynamic(() => import('@/components/LineaDeCredito/Provedor/Reportes/SubGrupoTarjetaCliente'))

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
    ReportesConsumo: <Reportesdeconsumo />,
    ReporteConsumoTerminal: <ReporteConsumoTerminal />,
    ReportePorTerminal: <ReportePorTerminal />,
    CalificacionServicio: <CalificacionServicio />,
    ReporteCierreDeTurno: <ReporteCierreDeTurno />,
    ResumenConsumos: <ResumenConsumos />,
    ReporteRecargas: <ReporteRecargas serverMode={'light'} />,
    ConsumoGPS: <ConsumoGPS />,
    TarjetabienteCliente: <TarjetabienteCliente />,
    GrupoTarjetaCliente: <GrupoTarjetaCliente />,
    SubGrupoTarjetaCliente:<SubGrupoTarjetaCliente/>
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
