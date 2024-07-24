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
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

const OpcionesConfiguracion = ({ tabContentList }: { tabContentList: { [key: string]: ReactElement } }) => {
  const params = useParams()

  const { selectedOption } = useContext(useOptionContext)

  const [activeTab, setActiveTab] = useState('tipo-negocios')

  const handleChange = (event: SyntheticEvent, value: string) => {
    renderTabPanel()
    setActiveTab(value)
  }

  const renderTabPanel = () => {
    switch (selectedOption) {
      case 'restaurante':
        return (
          <Tab
            value='restaurante'
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionTags.mesa}
            iconPosition='start'
          />
        )
      case 'servicios-profesionales':
        return (
          <Tab
            value='servicios'
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionTags.serviciosProfesionales}
            iconPosition='start'
          />
        )
      case 'salon-actividades':
        return (
          <Tab
            value='empresaServicios'
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionTags.empresaServicios}
            iconPosition='start'
          />
        )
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
              <Tab
                value='tipo-negocios'
                label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionTags.tipoNegocio}
                iconPosition='start'
              />
              {renderTabPanel()}
              <Tab
                value='operadores'
                label={TraduccionPages(useParams())?.Reseervaciones.ConfiguracionTags.operadores}
                iconPosition='start'
              />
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
