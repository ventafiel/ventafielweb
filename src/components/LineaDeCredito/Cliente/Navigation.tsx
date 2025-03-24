'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports

// Component Imports
import UserRight from '../Cliente/ButtonNavigation'



const RecargasPago = dynamic(() => import('@/components/LineaDeCredito/Cliente/RecargasPagos'))
const TarjetaHabiente = dynamic(() => import('@/components/LineaDeCredito/Cliente/TarjetabienteCliente'))
const GrupoTarjetaCliente = dynamic(() => import('@/components/LineaDeCredito/Cliente/GrupoTarjetaCliente'))
const SubGrupoTarjetaCliente = dynamic(() => import('@/components/LineaDeCredito/Cliente/SubGrupoTarjetaCliente'))


// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
    RecargasPago: <RecargasPago />,
    TarjetaHabiente: <TarjetaHabiente/>,
    GrupoTarjetaCliente: <GrupoTarjetaCliente/>,
    SubGrupoTarjetaCliente: <SubGrupoTarjetaCliente/>,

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
