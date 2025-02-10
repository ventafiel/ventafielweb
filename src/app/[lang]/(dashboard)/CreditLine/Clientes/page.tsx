
'use client'

import ClientsTable from '@/components/LineaDeCredito/Provedor/Cliente/ClientsTable'
import FormValidationBasic from '@/components/LineaDeCredito/Provedor/Cliente/FormValidationBasic'

import { useState } from 'react'
import Navigation from '@/components/LineaDeCredito/Provedor/Cliente/Navigation'
import { useAtom } from 'jotai'
import { paramsNavigationLc } from '@/components/LineaDeCredito/Provedor/Cliente/atoms'

export default function CreditLine() {
    const [visible, setTable] = useState<boolean>(true)

    const [params, setClienteId] = useAtom(paramsNavigationLc)

    return (
        <div>
            {(visible) ?
                <ClientsTable isTickets={false} setTable={setTable} setClienteId={setClienteId} />
                :
                <>
                    <div>
                        <FormValidationBasic params={params} />
                        <div className='mt-5'>
                            <Navigation />
                        </div>
                    </div></>

            }
        </div>
    )
}
