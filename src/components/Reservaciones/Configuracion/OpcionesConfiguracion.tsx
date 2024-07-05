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
import TabList from '@mui/lab/TabList'
import { useContext } from 'react'
import { useOptionContext } from '@/hooks/UseOptionContext'

const OpcionesConfiguracion = ({ tabContentList }: { tabContentList: { [key: string]: ReactElement } }) => {
  const { selectedOption } = useContext(useOptionContext)

  const [activeTab, setActiveTab] = useState('tipo-negocios')

  const handleChange = (event: SyntheticEvent, value: string) => {
    renderTabPanel()
    setActiveTab(value)
  }

  console.log(selectedOption)
  const renderTabPanel = () => {
    switch (selectedOption) {
      case 'restaurante':
        return <Tab value='restaurante' label='Restaurante' iconPosition='start' />
      case 'servicios-profesionales':
        return <Tab value='servicios' label='Servicios Profesionales' iconPosition='start' />
      case 'salon-actividades':
        return <Tab value='salon' label='Salon de Actividades' iconPosition='start' />
      default:
        return null
    }
  }

  return (
    <>
      <TabContext value={activeTab}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <TabList variant='scrollable' onChange={handleChange} className='border-be'>
              <Tab value='tipo-negocios' label='Tipo de negocios' iconPosition='start' />
              {renderTabPanel()}
              <Tab value='operadores' label='Operadores' iconPosition='start' />
            </TabList>
          </Grid>
          <Grid item xs={12}>
            <TabPanel value={activeTab} className='p-0'>
              {tabContentList[activeTab]}
            </TabPanel>
          </Grid>
        </Grid>
      </TabContext>
    </>
  )
}

export default OpcionesConfiguracion
