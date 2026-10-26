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
import CustomTabList from '@/components/LineaDeCredito/Provedor/Cliente/TabList'

interface props {
  tabContentList: { [key: string]: ReactElement }
}

export default function ButtonNavigation({ tabContentList }: props) {
  const [activeTab, setActiveTab] = useState('RecargasPago')

  const handleChange = (event: SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  return (
    <div>
      <TabContext value={activeTab}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
              <Tab value='RecargasPago' label='Recargas y Pagos' className='mr-2' />
              <Tab value='ReporteConsumo' label='Reporte de Consumo' className='mr-2' />
              <Tab value='ResumenConsumo' label='Resumen de Consumos' className='mr-2' />
              <Tab value='ConsumoTarjeta' label='Consumo de Tarjeta' className='mr-2' />
              <Tab value='ReporteRecargas' label='Reporte de Recargas' className='mr-2' />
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
