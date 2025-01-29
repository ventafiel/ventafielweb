//import FormValidationBasic from '@/components/LineaDeCredito/Provedor/Cliente/FormValidationBasic'
//import Navigation from '@/components/LineaDeCredito/Provedor/Cliente/Navigation'
import ClientsTable from "@/components/Tickets/ClientsTable"

export default function CreditLine() {
  return (
    <div>
      <ClientsTable isTickets={false} />
      {/*<FormValidationBasic />
      <div className='mt-5'>
        <Navigation />
      </div>*/}
    </div>
  )
}
