'use client'

import dynamic from 'next/dynamic'

// React Imports
import type { ReactElement } from 'react'

// Component Imports
const Generales = dynamic(() => import('@/components/LineaDeCredito/Cliente/Tarjetas/Navigation/Generales'))
const TarjetaRecargas = dynamic(() => import('@/components/LineaDeCredito/Cliente/Tarjetas/Navigation/TarjetaRecargas'))


import UserRight from './ButtonNavigation'

import type { SystemMode } from '@/@core/types'

// Vars
const tabContentList = (serverMode: SystemMode): { [key: string]: ReactElement } => ({
    Generales: <Generales serverMode={serverMode} />,
    consumos: <Generales serverMode={serverMode} />,
    recargas: <TarjetaRecargas />,
    auditoria: <Generales serverMode={serverMode} />
})

const UserViewTab = ({ serverMode }: { serverMode: SystemMode }) => {
    // Vars

    return (
        <div>
            <UserRight tabContentList={tabContentList(serverMode)} />
        </div>
    )
}

export default UserViewTab
