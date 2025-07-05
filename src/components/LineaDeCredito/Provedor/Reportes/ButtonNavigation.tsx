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
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { usePermissions } from '@/hooks/usePermissions'

interface props {
    tabContentList: { [key: string]: ReactElement }
}

export default function ButtonNavigation({ tabContentList }: props) {
    const [activeTab, setActiveTab] = useState('tarjetaHabiente')
    const { hasPermission } = usePermissions()

    const handleChange = (event: SyntheticEvent, value: string) => {
        setActiveTab(value)
    }

    const handleDropdownSelect = (value: string) => {
        setActiveTab(value)
    }

    useEffect(() => {
        setActiveTab('ReportesConsumo')
    }, [])

    // Filter menu options based on permissions
    const getFilteredMenuOptions = () => {
        const allOptions = [
            { label: 'Reporte de Consumos', value: 'ReportesConsumo', accionId: ACTION_IDS.REPORTE_CONSUMOS },
            { label: 'Reporte Por Terminal', value: 'ReportePorTerminal', accionId: ACTION_IDS.REPORTE_POR_TERMINAL },
            { label: 'Resumen de Consumos', value: 'ResumenConsumos', accionId: ACTION_IDS.RESUMEN_CONSUMOS },
            { label: 'Consumo y Lectura de GPS', value: 'ConsumoGPS', accionId: ACTION_IDS.CONSUMO_LECTURA_GPS }
        ]

        return allOptions.filter(option => hasPermission(option.accionId))
    }

    // Check if user has permission for a specific tab
    const hasTabPermission = (tabValue: string) => {
        const tabPermissions = {
            'ReportesConsumo': ACTION_IDS.REPORTE_CONSUMOS,
            'ReportePorTerminal': ACTION_IDS.REPORTE_POR_TERMINAL,
            'ResumenConsumos': ACTION_IDS.RESUMEN_CONSUMOS,
            'ConsumoGPS': ACTION_IDS.CONSUMO_LECTURA_GPS,
            'ReporteRecargas': ACTION_IDS.REPORTE_RECARGAS,
            'ReporteCierreDeTurno': ACTION_IDS.REPORTE_CIERRE_TURNOS,
            'CalificacionServicio': ACTION_IDS.CALIFICACION_SERVICIOS
        }

        return hasPermission(tabPermissions[tabValue as keyof typeof tabPermissions])
    }

    return (
        <div>
            <TabContext value={activeTab}>
                <Grid container spacing={6}>
                    <Grid item xs={12}>
                        <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
                            <AccionPermisoWrapper accionId={ACTION_IDS.REPORTE_CONSUMOS}>
                                <StyledMenu
                                    label='Reporte de Consumo'
                                    options={getFilteredMenuOptions().map(option => ({
                                        label: option.label,
                                        value: option.value
                                    }))}
                                    onSelect={handleDropdownSelect}
                                />
                            </AccionPermisoWrapper>

                            <AccionPermisoWrapper accionId={ACTION_IDS.REPORTE_RECARGAS}>
                                <Tab value='ReporteRecargas' label='Reporte de recargas' className='ml-2 mr-2' />
                            </AccionPermisoWrapper>

                            <AccionPermisoWrapper accionId={ACTION_IDS.REPORTE_CIERRE_TURNOS}>
                                <Tab value='ReporteCierreDeTurno' label='Reporte de Cierre de Turno' className='ml-2 mr-2' />
                            </AccionPermisoWrapper>

                            <AccionPermisoWrapper accionId={ACTION_IDS.CALIFICACION_SERVICIOS}>
                                <Tab value='CalificacionServicio' label='Calificación de Servicios' className='mr-2' />
                            </AccionPermisoWrapper>
                        </CustomTabList>
                    </Grid>
                    <Grid item xs={12}>
                        {hasTabPermission(activeTab) && (
                            <TabPanel value={activeTab} className='p-0'>
                                {tabContentList[activeTab]}
                            </TabPanel>
                        )}
                    </Grid>
                </Grid>
            </TabContext>
        </div>
    )
}
