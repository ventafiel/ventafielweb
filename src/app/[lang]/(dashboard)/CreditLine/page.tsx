'use client'

import ClientsTable from '@/components/LineaDeCredito/Provedor/Cliente/ClientsTable'

//import FormValidationBasic from '@/components/LineaDeCredito/Provedor/Cliente/FormValidationBasic'
import Navigation from '@/components/LineaDeCredito/Provedor/Cliente/Navigation'

export default function CreditLine() {
  return (
    <div>
      <ClientsTable />
      {/*<FormValidationBasic />*/}
      <div className='mt-5'>
        <Navigation />
      </div>
    </div>
  )
}
