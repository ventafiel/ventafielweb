

'use client'

import React, {type SyntheticEvent, useEffect, useState,  } from 'react'
import { Box, Tabs, Tab } from '@mui/material'

// import { TraduccionPages } from '@/utils/TraduccionPages'

import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

// import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import Reviews from '@/components/E-Commerce/Satisfaction/Reviews/Reviews'
import Complaints from '@/components/E-Commerce/Satisfaction/Complaints/Complaints'
import ComplaintsSettings from '@/components/E-Commerce/Satisfaction/ComplaintsSettings/ComplaintsSettings'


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

export default function  Satisfaccion() {
  const [value, setValue] = useState(0);
  
  // const params = useParams();
  const { setIsOpen, setCurrentStep } = useTour()


  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(21)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])



  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue);
  }



  return (
     <div>
          <Box sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '500px' }}>
              <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
                <Tab label={/*TraduccionPages(params)?.Empresa.EmpresaTabs.usuariosWeb*/ "Reseñas"} {...a11yProps(0)} />
                <Tab
                  label={/*TraduccionPages(params)?.Empresa.EmpresaTabs.usuariosTerminales*/"Reclamaciones"}
                  {...a11yProps(1)}
                  className='step-35'
                  onClick={() => {
                    setCurrentStep(35)
                  }}
                />
                <Tab label={/*TraduccionPages(params)?.Empresa.EmpresaTabs.usuariosWeb*/ "Configuración de Reclamaciones"} {...a11yProps(2)} />
              </Tabs>
            </Box>

            <CustomTabPanel value={value} index={0}>
              <AccionPermisoWrapper accionId={ACTION_IDS.USUARIOS_WEB}>
                <Reviews/>
              </AccionPermisoWrapper>
            </CustomTabPanel>
            <CustomTabPanel value={value} index={1}>
              <AccionPermisoWrapper accionId={ACTION_IDS.USUARIOS_TERMINALES}>
                <Complaints />
              </AccionPermisoWrapper>
            </CustomTabPanel>
            <CustomTabPanel value={value} index={2}>
              <AccionPermisoWrapper accionId={ACTION_IDS.USUARIOS_TERMINALES}>
                <ComplaintsSettings />
              </AccionPermisoWrapper>
            </CustomTabPanel>
          </Box>
        </div>
  )
}

