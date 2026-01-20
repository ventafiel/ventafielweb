'use client'

import React, { useState } from 'react'
import { Card, CardContent, Box, Tab, Tabs } from '@mui/material'
import TableServicios from '@/components/AutorizacionesModulo/Configuracion/TableServicios'
import TableCategorias from '@/components/AutorizacionesModulo/Configuracion/TableCategorias'
import TableDoctores from '@/components/AutorizacionesModulo/Configuracion/TableDoctores'
import TableCategoriaDoctores from '@/components/AutorizacionesModulo/Configuracion/TableCategoriaDoctores'
import TableAseguradoras from '@/components/AutorizacionesModulo/Configuracion/TableAseguradoras'
import CustomTabs from '@/components/AutorizacionesModulo/Configuracion/CustomTabs'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  )
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  }
}

const ConfiguracionPage = () => {
  // Tabs principales
  const [mainTab, setMainTab] = useState(0)
  
  // Sub-tabs
  const [serviciosTab, setServiciosTab] = useState(0)
  const [doctoresTab, setDoctoresTab] = useState(0)

  const handleMainTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue)
  }

  return (
    <Card>
      <CardContent>
        {/* Tabs principales */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs 
            value={mainTab} 
            onChange={handleMainTabChange} 
            aria-label="tabs principales"
          >
            <Tab label="Servicios" {...a11yProps(0)} />
            <Tab label="Doctores" {...a11yProps(1)} />
            <Tab label="Aseguradoras" {...a11yProps(2)} />
          </Tabs>
        </Box>

        {/* Panel de Servicios */}
        <TabPanel value={mainTab} index={0}>
          <CustomTabs
            tabs={['Lista De Servicios', 'Lista De Categorías']}
            activeTab={serviciosTab}
            onChange={setServiciosTab}
          />

          <TabPanel value={serviciosTab} index={0}>
            <TableServicios />
          </TabPanel>

          <TabPanel value={serviciosTab} index={1}>
            <TableCategorias />
          </TabPanel>
        </TabPanel>

        {/* Panel de Doctores */}
        <TabPanel value={mainTab} index={1}>
          <CustomTabs
            tabs={['Lista De Doctores', 'Lista Categoría Doctores']}
            activeTab={doctoresTab}
            onChange={setDoctoresTab}
          />

          <TabPanel value={doctoresTab} index={0}>
            <TableDoctores />
          </TabPanel>

          <TabPanel value={doctoresTab} index={1}>
            <TableCategoriaDoctores />
          </TabPanel>
        </TabPanel>

        {/* Panel de Aseguradoras */}
        <TabPanel value={mainTab} index={2}>
          <TableAseguradoras />
        </TabPanel>
      </CardContent>
    </Card>
  )
}

export default ConfiguracionPage