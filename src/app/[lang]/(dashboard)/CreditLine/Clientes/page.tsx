'use client'

import ClientsTable from '@/components/LineaDeCredito/Provedor/Cliente/ClientsTable'

export default function CreditLine() {
    return (
        <div>
            <ClientsTable isTickets={false} />
        </div>
    )
}
