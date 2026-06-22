'use client'

import { useState } from 'react'
import { Box, Tab, Tabs } from '@mui/material'
import TableDelivery from "@/components/E-Commerce/Delivery/TableDelivery"
import FirstUserDiscountTab from '@/components/E-Commerce/Delivery/FirstUserDiscountTab'

function Delivery() {
  const [activeTab, setActiveTab] = useState<'delivery' | 'firstUsers'>('delivery')

  return (
    <div>
      <Box sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)} aria-label='delivery-tabs'>
          <Tab value='delivery' label='Delivery' />
          <Tab value='firstUsers' label='Primeros usuarios' />
        </Tabs>
      </Box>
      {activeTab === 'delivery' ? <TableDelivery /> : <FirstUserDiscountTab />}
    </div>
  )
}

export default Delivery
