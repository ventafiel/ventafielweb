'use client'

import { Box, Tab, Tabs } from '@mui/material'
import { useState } from 'react'
import TableEstadoCuentaAutorizaciones from '@/components/AutorizacionesModulo/EstadoCuenta/TableEstadoCuentaAutorizaciones'
import MetodoPago from '@/components/MyCompanyComponets/MetodoPago'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ paddingTop: '24px' }}>{children}</Box>}
    </div>
  )
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  }
}

export default function EstadoCuenta() {
  const [value, setValue] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <div>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '1000px' }}>
        <Tabs value={value} onChange={handleChange} aria-label='estado de cuenta tabs'>
          <Tab label='Estado de Cuenta' {...a11yProps(0)} />
          <Tab label='Agregar Metodo de Pago' {...a11yProps(1)} />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <TableEstadoCuentaAutorizaciones />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <MetodoPago />
      </CustomTabPanel>
    </div>
  )
}
