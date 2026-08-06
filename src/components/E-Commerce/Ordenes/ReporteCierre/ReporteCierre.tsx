'use client'

import { useState } from 'react'
import type { SyntheticEvent } from 'react'

import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import { Box, Tab, Tabs } from '@mui/material'

import Delivery from './Delivery'
import Cajeras from './Cajeras'
import IsCaribbeanSignSupply from '@/utils/conditionales'

const ReporteCierre = () => {
  const [value, setValue] = useState('delivery')

  const handleChange = (event: SyntheticEvent, newValue: string) => {
    setValue(newValue)
  }

  const Values = JSON.parse(localStorage.getItem('Values')!)

  return (
    <TabContext value={value}>
      <Box sx={{ width: '100%' }}>
        <Tabs value={value} onChange={handleChange} textColor='primary' indicatorColor='primary'>
          <Tab value='delivery' label='Delivery' />
          <Tab value='cajeras' label={IsCaribbeanSignSupply(Values.empresaId) ? 'Tienda' : 'Cajeras'} />
        </Tabs>
        <TabPanel value='delivery'>
          <Delivery />
        </TabPanel>
        <TabPanel value='cajeras'>
          <Cajeras />
        </TabPanel>
      </Box>
    </TabContext>
  )
}

export default ReporteCierre
