'use client'
import { Box, Tab, Tabs, Typography } from '@mui/material'
import { useAtom } from 'jotai';
import { moduleFromAtom } from '@/components/CRM/AppModule/Atoms';
import FormCompany from '@/components/MyCompanyComponets/FormCompany'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import ContactosMyCompany from '@/components/MyCompanyComponets/ContactosMyCompany'
import KeysCompany from '@/components/MyCompanyComponets/KeysCompany'

import FormApp from '@/components/MyCompanyComponets/FormApp'
import PreguntasFrecuentes from '@/components/MyCompanyComponets/PreguntasFrecuentes'
import TerminosCondicionesApp from '@/components/MyCompanyComponets/TerminosCondicionesApp'
import TarifasDelivery from '@/components/MyCompanyComponets/TarifasDelivery'
import { TraduccionPages } from '@/utils/TraduccionPages'

// import MetodoPago from '@/components/MyCompanyComponets/MetodoPago'

import { useTour } from '@reactour/tour'
import UserViewTab from '@/components/MyCompanyComponets/Audit/Navigation';

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function CustomTabPanel(props: TabPanelProps) {
  const { setIsOpen, setCurrentStep } = useTour()
  const [, setmoduleFrom] = useAtom<string>(moduleFromAtom)

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  // useEffect(() => {
  setmoduleFrom("MyCompany")

  // })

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

export default function MyCompany() {
  const { setCurrentStep } = useTour()
  const [value, setValue] = useState(0)

  const params = useParams()
  const translations = TraduccionPages(params)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  const InfoUser = JSON.parse(localStorage.getItem("Values")!)

  return (
    <div>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '100%' }}>
        <Typography variant='h6' sx={{ float: 'right' }}>ID EMPRESA: {InfoUser.empresaId}</Typography>
        <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
          <Tab label={translations.Empresa.Generales} {...a11yProps(0)} />
          <Tab label={translations.Empresa.Tarifas || 'Tarifas'} {...a11yProps(1)} />
          {/* <Tab
            label='Metodos De Pagos'
            {...a11yProps(2)}
            className='step-3'
            onClick={() => {
              setCurrentStep(3)
            }}
          /> */}
          <Tab
            label={translations.Empresa.Contactos}
            {...a11yProps(2)}
            className='step-5'
            onClick={() => {
              setCurrentStep(5)
            }}
          />
          <Tab
            label={translations.Empresa.App}
            {...a11yProps(3)}
            className='step-7'
            onClick={() => {
              setCurrentStep(7)
            }}
          />
          <Tab
            label={translations.Empresa.KeysEmpresaTab}
            {...a11yProps(4)}
            className='step-9'
            onClick={() => {
              setCurrentStep(9)
            }}
          />
          <Tab
            label={translations.Empresa.PreguntasFrecuentes}
            {...a11yProps(5)}
            className='step-10'
            onClick={() => {
              setCurrentStep(10)
            }}
          />
          <Tab
            label={translations.Empresa.TerminosCondicionesApp}
            {...a11yProps(6)}
            className='step-12'
            onClick={() => {
              setCurrentStep(12)
            }}
          />
          <Tab
            label={translations.Empresa.Auditoria}
            {...a11yProps(7)}
            className='step-11'
            onClick={() => {
              setCurrentStep(11)
            }}
          />
        </Tabs>

      </Box>
      <CustomTabPanel value={value} index={0}>
        <FormCompany params={useParams()} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <TarifasDelivery />
      </CustomTabPanel>
      {/* <CustomTabPanel value={value} index={2}>
        <MetodoPago></MetodoPago>
      </CustomTabPanel> */}
      <CustomTabPanel value={value} index={2}>
        <ContactosMyCompany params={useParams()} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={3}>
        <FormApp></FormApp>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={4}>
        <KeysCompany params={useParams()} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={5}>
        <PreguntasFrecuentes />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={6}>
        <TerminosCondicionesApp />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={7}>
        <UserViewTab params={params} />
      </CustomTabPanel>
    </div>
  )
}
