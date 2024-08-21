'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports
import type { PricingPlanType } from '@/types/pages/pricingTypes'

// Component Imports
import UserRight from './ButtonNavigation'

const TarjetaHabiente = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/TarjetaHabiente'))
const Tarjeta = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Tarjeta'))
const SecurityTab = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Recargas'))
const Recargas = dynamic(() => import('@/components/LineaDeCredito/Provedor/Cliente/Recargas'))
const NotificationsTab = dynamic(() => import('@mui/material/Grid'))
const ConnectionsTab = dynamic(() => import('@mui/material/Grid'))

// Vars
const tabContentList = (data: PricingPlanType[]): { [key: string]: ReactElement } => ({
  tarjetaHabiente: <TarjetaHabiente />,
  tarjeta: <Tarjeta data={data} />,
  security: <SecurityTab />,
  recargas: <Recargas />,
  notifications: <NotificationsTab />,
  connections: <ConnectionsTab />
})

const getPricingData = () => {
  return []
}

const UserViewTab = () => {
  // Vars
  const data = getPricingData()

  return (
    <div>
      <UserRight tabContentList={tabContentList(data)} />
    </div>
  )
}

export default UserViewTab
