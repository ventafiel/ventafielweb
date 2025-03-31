'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { SyntheticEvent, ReactElement } from 'react'

// MUI Imports
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Grid from '@mui/material/Grid'

// Component Imports
import CustomTabList from '@/components/LineaDeCredito/Provedor/Cliente/TabList'
import StyledMenu from '@/@menu/styles/StyledMenu'

interface props {
    tabContentList: { [key: string]: ReactElement }
}

export default function ButtonNavigation({ tabContentList }: props) {
    const [activeTab, setActiveTab] = useState('tarjetaHabiente')

    const handleChange = (event: SyntheticEvent, value: string) => {
        setActiveTab(value)
    }

    const handleDropdownSelect = (value: string) => {
        setActiveTab(value)
    }

    useEffect(() => {
        setActiveTab('ReportesConsumo')
    }, [])

    return (
        <div>
            <TabContext value={activeTab}>
                <Grid container spacing={6}>
                    <Grid item xs={12}>
                        <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
                            <StyledMenu

                                label='Reporte de Consumo'
                                options={[
                                    { label: 'Reporte de Consumos', value: 'ReportesConsumo' },
                                    { label: 'Reporte Por Terminal', value: 'ReportePorTerminal' },
                                    { label: 'Resumen de Consumos', value: 'ResumenConsumos' },
                                    { label: 'Consumo y Lectura de GPS', value: 'ConsumoGPS' },
                                    { label: 'TarjetahabienteCliente', value: 'TarjetabienteCliente' },
                                    { label: 'GrupoTarjetaCliente', value: 'GrupoTarjetaCliente' },
                                    { label: 'SubGrupoTarjetaCliente', value: 'SubGrupoTarjetaCliente' }
                                ]}
                                onSelect={handleDropdownSelect}
                            />
                            <Tab value='ReporteRecargas' label='Reporte de recargas' className='ml-2 mr-2' />

                            <Tab value='ReporteCierreDeTurno' label='Reporte de Cierre de Turno' className='ml-2 mr-2' />

                            <Tab value='TarjetaRecargas' label='Tarjeta Recargas' className='ml-2 mr-2' />

                            <Tab value='CalificacionServicio' label='Calificación de Servicios' className='mr-2' />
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
