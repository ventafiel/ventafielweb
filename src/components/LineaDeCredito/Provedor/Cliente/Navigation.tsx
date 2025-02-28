'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'

const TarjetaHabiente = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/TarjetaHabiente'))
const Tarjeta = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Tarjeta'))
const SecurityTab = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Recargas'))
const Recargas = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Recargas'))
const Reportesdeconsumo = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Reportes'))
const NotificationsTab = dynamic(() => import('@mui/material/Grid'))
const ConnectionsTab = dynamic(() => import('@mui/material/Grid'))
const EstadoCuenta = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/EstadoCuenta'))

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
  tarjetaHabiente: <TarjetaHabiente />,
  tarjeta: <Tarjeta />,
  security: <SecurityTab />,
  recargas: <Recargas />,
  notifications: <NotificationsTab />,
  connections: <ConnectionsTab />,
  ReportesConsumo:<Reportesdeconsumo/>,
  estadoCuenta: <EstadoCuenta />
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
