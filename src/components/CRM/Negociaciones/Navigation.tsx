'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Redux Imports
import { useSelector } from 'react-redux'
import type { RootState } from '@/redux-store'

// Type Imports

// Component Imports
import UserRight from './ButtonNavigation'
import { useEffect } from 'react'
import { useAtom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import { GetNegotiationPhases } from '@/libs/CRMApi/NegotiationsRequests'
import type { ColumnType } from '@/types/apps/kanbanTypes'

export interface Phases {
  Name: string;
  Description: null | string;
  Percentaje: number;
  CloseDeals: boolean;
  Deals: null;
  ActivityConditions: null;
  Id: number;
  IsEnabled: boolean;
  IsNull: boolean;
}

export const PhasesAtom = atomWithStorage<Phases[]>('negotiationPhases', [])

export const PhasesColumnsAtom = atomWithStorage<ColumnType[]>('negotiationPhasesColumns', [])



const Negotiation = dynamic(() => import('@/components/CRM/Negociaciones/Negociaciones'))

const Supervision = dynamic(() => import('@/components/CRM/Negociaciones/SupervisionReport/Supervision'))
const ReporteDeCierre = dynamic(() => import('@/components/CRM/Negociaciones/ReporteCierre/ReporteDeCierre'))
const SupervisionNegociaciones = dynamic(() => import('@/components/CRM/Negociaciones/SupervisionNegociaciones/supervisionNegociaciones'))
const Calendario = dynamic(() => import('@/components/CRM/Negociaciones/Calendario/Calendario'))
const Presentaciones = dynamic(() => import('@/components/CRM/Presentaciones/PresentacionesTable'))

const Citas = dynamic(() => import('@/components/CRM/Negociaciones/Citas/Citas'))
const Prospects = dynamic(() => import('@/components/CRM/Negociaciones/ReportProspects'))
const ReporteNegociaciones = dynamic(() => import('@/components/CRM/Negociaciones/ReporteNegociaciones'))
const Llamadas = dynamic(() => import('@/components/CRM/Negociaciones/ReporteCalls'))

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
  negociacion: <Negotiation />,
  supervision: <Supervision />,
  cierre: <ReporteDeCierre />,
  supervisionNegociaciones: <SupervisionNegociaciones />,
  calendario: <Calendario />,

  citas: <Citas />
,
  presentaciones: <Presentaciones />,
  prospects: <Prospects/>,
  negociaciones: <ReporteNegociaciones />,
  llamadas: <Llamadas />
})

const UserViewTab = () => {
  // Vars

  const kanbanStore = useSelector((state: RootState) => state.kanbanReducer)
  const [nPhases, setnPhases] = useAtom<Phases[]>(PhasesAtom)
  const [/*nPhasesColumns*/, setnPhasesColumns] = useAtom<ColumnType[]>(PhasesColumnsAtom)

  useEffect(() => {

    GetPhases()
  }, [])

  useEffect(() => {
    const phasesColumns: ColumnType[] = nPhases.filter(phase => phase.Id !== 0).map(phase => {

      const columnsInFakeDb = kanbanStore.columns.find(col => col.id === phase.Id)

      return ({
        id: phase.Id,
        title: phase.Name,
        color: columnsInFakeDb !== null && columnsInFakeDb !== undefined ? columnsInFakeDb.color : undefined,
        icon: columnsInFakeDb !== null && columnsInFakeDb !== undefined ? columnsInFakeDb.icon : undefined,
        taskIds: []

      })
    })

    setnPhasesColumns(phasesColumns);
  }, [nPhases])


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
