// import LineAreaYearlySalesChart from '@/components/LoyaltyComponents/Clientes/LineAreaMonthlySalesChart'

import NavbarContent from '@/components/LoyaltyComponents/Clientes/NavbarContent'
import LayoutHeader from '@layouts/components/horizontal/Header'
import Navbar from '@layouts/components/horizontal/Navbar'
import Pages from './Customers/page'

const Page = () => {
  return (
    <div>
      <LayoutHeader>
        <Navbar>
          <NavbarContent />
        </Navbar>
        <Pages />
      </LayoutHeader>
    </div>
  )
}

export default Page
