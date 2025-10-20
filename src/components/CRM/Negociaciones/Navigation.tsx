'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'


const Negotiation = dynamic(() => import('@/components/CRM/Negociaciones/Negociaciones'))

const Supervision = dynamic(() => import('@/components/CRM/Negociaciones/SupervisionReport/Supervision'))
const ReporteDeCierre = dynamic(() => import('@/components/CRM/Negociaciones/ReporteCierre/ReporteDeCierre'))
const SupervisionNegociaciones = dynamic(() => import('@/components/CRM/Negociaciones/SupervisionNegociaciones/supervisionNegociaciones'))


// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
  negociacion: <Negotiation />,
  supervision: <Supervision />,
  cierre: <ReporteDeCierre />,
  supervisionNegociaciones: <SupervisionNegociaciones/>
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
