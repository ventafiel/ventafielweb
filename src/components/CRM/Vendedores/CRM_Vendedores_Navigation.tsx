
import type { ReactElement } from 'react'
import TableVendedores from '@/components/CRM/Vendedores/TableVendedores';
import KpiSellers from '@/components/CRM/Vendedores/KpiSellers';
import VendedoresButtonNavigation from '@/components/CRM/Vendedores/CRM_VendedoresButtonNavigation';

const TabContent = (): {[key: string]: ReactElement} => ({
  sellers: <TableVendedores />,
  kpiSellers: <KpiSellers/>
})

const CRM_Vendedores_Navigation = () => {
  return (
    <div>
      <VendedoresButtonNavigation tabContentList={TabContent()}/>
    </div>
  )
}

export default CRM_Vendedores_Navigation;
