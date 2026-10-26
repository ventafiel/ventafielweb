'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'


const TarjetaHabiente = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/TarjetaHabiente'))
const Tarjeta = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/TarjetaDetalles/TarjetaDetalles'))
const Consumo = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Consumo'))
const Tickets = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Tickets'))
const SecurityTab = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Recargas'))
const Recargas = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Recargas'))
const NotificationsTab = dynamic(() => import('@mui/material/Grid'))
const ConnectionsTab = dynamic(() => import('@mui/material/Grid'))
const EstadoCuenta = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/EstadoCuenta'))
const ResumenConsumos = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/ResumenConsumos'))

const SolicitudTarjetaTab = dynamic(
  () => import('@/components/LineaDeCredito/Cliente/Tarjetas/SolicitudTarjeta/SolicitudTarjetaTab')
)

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
  tarjetaHabiente: <TarjetaHabiente />,
  tarjeta: <Tarjeta />,
  solicitudTarjeta: <SolicitudTarjetaTab />,
  consumo: <Consumo />,
  tickets: <Tickets />,
  security: <SecurityTab />,
  recargas: <Recargas />,
  ResumenConsumos: <ResumenConsumos />,
  notifications: <NotificationsTab />,
  connections: <ConnectionsTab />,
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
