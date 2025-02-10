
'use client'

import ClientsTable from '@/components/LineaDeCredito/Provedor/Cliente/ClientsTable'
import FormValidationBasic from '@/components/LineaDeCredito/Provedor/Cliente/FormValidationBasic'

import { useState } from 'react'
import Navigation from '@/components/LineaDeCredito/Provedor/Cliente/Navigation'

export default function CreditLine() {
    const [visible, setTable] = useState<boolean>(true)

    const [params, setClienteId] = useState<{ clienteid: number, empresaid: number }>({ clienteid: 0, empresaid: 0 })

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
