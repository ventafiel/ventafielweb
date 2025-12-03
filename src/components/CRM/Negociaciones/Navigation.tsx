'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'
import {useEffect} from 'react'
import { useAtom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import { GetNegotiationPhases } from '@/libs/CRMApi/NegotiationsRequests'

export interface Phases {
  Name:               string;
  Description:        null | string;
  Percentaje:         number;
  CloseDeals:         boolean;
  Deals:              null;
  ActivityConditions: null;
  Id:                 number;
  IsEnabled:          boolean;
  IsNull:             boolean;
}

export const  PhasesAtom = atomWithStorage<Phases[]>('negotiationPhases', [])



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

  const [, setnPhases] = useAtom<Phases[]>(PhasesAtom)

    useEffect(() => {

          GetPhases()
        }, [])

    const GetPhases = async () => {

          const resp = await GetNegotiationPhases();

          setnPhases(resp);
        }


  return (
    <div>
      <UserRight tabContentList={tabContentList()} />
    </div>
  )
}

export default UserViewTab
