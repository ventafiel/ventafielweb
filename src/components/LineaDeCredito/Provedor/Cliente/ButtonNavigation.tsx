'use client'

// React Imports
import { useState } from 'react'
import type { SyntheticEvent, ReactElement } from 'react'

// MUI Imports
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Grid from '@mui/material/Grid'

// Component Imports
import CustomTabList from '@core/components/mui/TabList'

export default function ButtonNavigation({ tabContentList }: { tabContentList: { [key: string]: ReactElement } }) {
  const [activeTab, setActiveTab] = useState('tarjetaHabiente')

  const handleChange = (event: SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  return (
    <div>
      <TabContext value={activeTab}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
              <Tab value='tarjetaHabiente' label='Tarjeta Habiente' />
              <Tab value='tarjeta' label='Tarjeta' />
              <Tab value='recargas' label='Recargas' />
              <Tab value='Consumos' label='Consumos' />
              <Tab value='Tickets' label='Tickets' />
              <Tab value='Estado de Cuenta' label='Estado de Cuenta' />
              <Tab value='Auditoria' label='Auditoria' />
            </CustomTabList>
          </Grid>
          <Grid item xs={12}>
            <TabPanel value={activeTab} className='p-0'>
              {tabContentList[activeTab]}
            </TabPanel>
          </Grid>
        </Grid>
      </TabContext>
    </div>
  )
}
