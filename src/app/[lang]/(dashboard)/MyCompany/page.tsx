'use client'
import { Box, Tab, Tabs } from '@mui/material'

import FormCompany from '@/components/MyCompanyComponets/FormCompany'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import ContactosMyCompany from '@/components/MyCompanyComponets/ContactosMyCompany'
import KeysCompany from '@/components/MyCompanyComponets/KeysCompany'

import FormApp from '@/components/MyCompanyComponets/FormApp'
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

export default function MyCompany() {
  const [value, setValue] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <div>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '1000px' }}>
        <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
          <Tab label='Generales' {...a11yProps(0)} />
          <Tab label='Metodos De Pagos' {...a11yProps(1)} />
          <Tab label='Contactos' {...a11yProps(2)} />
          <Tab label='App' {...a11yProps(3)} />
          <Tab label='Keys Empresa' {...a11yProps(4)} />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <FormCompany params={useParams()} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <MetodoPago></MetodoPago>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <ContactosMyCompany params={useParams()} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={3}>
        <FormApp></FormApp>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={4}>
        <KeysCompany params={useParams()} />
      </CustomTabPanel>
    </div>
  )
}
