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
    const [activeTab, setActiveTab] = useState('supervision')
    const [activeSupervisionTab, setActiveSupervisionTab] = useState('supervision')

    const handleChange = (event: SyntheticEvent, value: string) => {
        setActiveTab(value)
    }

    const handleSupervisionChange = (event: SyntheticEvent, value: string) => {
        setActiveSupervisionTab(value)
    }

    const renderSupervisionTabs = () => (
        <TabContext value={activeSupervisionTab}>
            <Grid container spacing={6}>
                <Grid item xs={12}>
                    <CustomTabList onChange={handleSupervisionChange} variant='scrollable' pill='true'>
                        <Tab value='supervision' label='Resumen' className='mr-2' />
                        <Tab value='prospects' label='Prospectos' className='mr-2' />
                        <Tab value='negociaciones' label='Negociaciones' className='mr-2' />
                        <Tab value='presentaciones' label='Presentaciones' className='mr-2' />
                        <Tab value='citas' label='Citas' className='mr-2' />
                        <Tab value='llamadas' label='Llamadas' className='mr-2' />
                        
                        {/* <Tab value='ventas' label='Ventas' className='mr-2' /> */}
                    </CustomTabList>
                </Grid>
                <Grid item xs={12}>
                    <TabPanel value={activeSupervisionTab} className='p-0'>
                        {tabContentList[activeSupervisionTab]}
                    </TabPanel>
                </Grid>
            </Grid>
        </TabContext>
    )

    return (
        <div>
            <TabContext value={activeTab}>
                <Grid container spacing={6}>
                    <Grid item xs={12}>
                        <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
                            <Tab value='supervisionNegociaciones' label='Negociaciones' className='mr-2' />
                            <Tab value='negociacion' label='Negociaciones 2' className='mr-2' />
                            <Tab value='supervision' label='Supervision de ventas' className='mr-2' />
                            <Tab value='cierre' label='Reporte de cierre' className='mr-2' />
                            <Tab value='calendario' label='Calendario' className='mr-2' />
                        </CustomTabList>
                    </Grid>
                    <Grid item xs={12}>
                        <TabPanel value={activeTab} className='p-0'>
                            {activeTab === 'supervision' ? renderSupervisionTabs() : tabContentList[activeTab]}
                        </TabPanel>
                    </Grid>
                </Grid>
            </TabContext>
        </div>
    )
}
