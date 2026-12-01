
'use client'

import type { SyntheticEvent, ReactElement  } from 'react'
import { useState } from 'react'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Grid from '@mui/material/Grid'

import CustomTabList from '@/components/LineaDeCredito/Provedor/Cliente/TabList'

interface props {
  tabContentList: { [key: string]: ReactElement}
}

 export default function VendedoresButtonNavigation({tabContentList}: props) {
  const [activeTab, setActiveTab] = useState<string>('sellers')

  const handleChange = (event: SyntheticEvent, value: string) => {
    setActiveTab(value);
  }

  return (
    <div>
      <TabContext value={activeTab}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
              <Tab value='sellers' label='Vendedores' className='mr-2'/>
              <Tab value='kpiSellers' label='KPI Vendedores' className='mr-2'/>
            </CustomTabList>
          </Grid>
          <Grid item xs={12}>
            <TabPanel value={activeTab} className='p-0'>
               {
                tabContentList[activeTab]
               }
            </TabPanel>
          </Grid>
        </Grid>
      </TabContext>
    </div>
  )
}

