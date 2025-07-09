'use client'
import { Box, Tab, Tabs } from '@mui/material'

import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import TableEstadoCuenta from '@/components/MyCompanyComponets/EstadoCuenta/TableEstadoCuenta'
import MetodoPago from '@/components/MyCompanyComponets/MetodoPago'
import { useTour } from '@reactour/tour'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function CustomTabPanel(props: TabPanelProps) {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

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

  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(39)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])



  // const { setCurrentStep } = useTour()
  const [value, setValue] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <div>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '1000px' }}>
        <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
          <Tab label='Estado de Cuenta' {...a11yProps(0)} />
          <Tab
            label='Agregar Metodo de Pago'
            {...a11yProps(1)}
            className='step-3'
            onClick={() => {
              setCurrentStep(3)
            }}
          />

        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <AccionPermisoWrapper accionId={ACTION_IDS.ESTADO_DE_CUENTA}>
          <TableEstadoCuenta param={useParams()} />
        </AccionPermisoWrapper>
        {/* <FormCompany params={useParams()} /> */}
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <AccionPermisoWrapper accionId={ACTION_IDS.METODO_DE_PAGO}>
          <MetodoPago></MetodoPago>
        </AccionPermisoWrapper>
      </CustomTabPanel>

    </div>
  )
}
