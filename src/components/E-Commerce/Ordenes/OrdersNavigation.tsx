'use client'

import { useState } from 'react'
import type { ReactElement, SyntheticEvent } from 'react'

import Grid from '@mui/material/Grid'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'

import CustomTabList from '@/components/LineaDeCredito/Provedor/Cliente/TabList'

interface Props {
  tabContentList: { [key: string]: ReactElement }
}

export default function OrdersNavigation({ tabContentList }: Props) {
  const [activeTab, setActiveTab] = useState('ListadoDeOrdenes')

  const handleChange = (event: SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  return (
    <TabContext value={activeTab}>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
            <Tab value='ListadoDeOrdenes' label='Listado De Ordenes' className='mr-2' />
            <Tab value='RestriccionesDeVenta' label='Restricciones De Venta' className='mr-2' />
            <Tab value='ReporteDeCierre' label='Reporte De Cierre' className='mr-2' />
          </CustomTabList>
        </Grid>
        <Grid item xs={12}>
          <TabPanel value={activeTab} className='p-0'>
            {tabContentList[activeTab]}
          </TabPanel>
        </Grid>
      </Grid>
    </TabContext>
  )
}