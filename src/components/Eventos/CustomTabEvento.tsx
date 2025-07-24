'use client'

import React, { useState } from 'react'
import TableEventosComponent from '@/components/eventosComponent/tableEventos'
import { Tabs, Tab, Box } from '@mui/material'
import TableCategoria from '@/components/eventosComponent/TabCategoria';

export function CustomTabPanel(props: { children?: React.ReactNode; index: number; value: number }) {
    const { children, value, index, ...other } = props

    return (
        <div
            role='tabpanel'
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
        </div>
    )
}

function a11yProps(index: number) {
    return {
        id: `simple-tab-${index}`,
        'aria-controls': `simple-tabpanel-${index}`
    }
}

export default function EventosPage() {
    const [tab, setTab] = useState(0)

    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setTab(newValue)
    }

    return (
        <>
            <Tabs value={tab} onChange={handleChange} aria-label='basic tabs example'>
                <Tab label='Eventos' {...a11yProps(0)} />
                <Tab label='Categoria' {...a11yProps(1)} />
            </Tabs>
            <CustomTabPanel value={tab} index={0}>
                <TableEventosComponent />
            </CustomTabPanel>
            <CustomTabPanel value={tab} index={1}>
                <TableCategoria />
            </CustomTabPanel>
        </>
    )
}
