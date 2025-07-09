'use client'
import UsuariosWeb from '@/components/LoyaltyComponents/MiEmpresa/UsuariosWeb'
import UsuariosTerminales from '@/components/LoyaltyComponents/MiEmpresa/UsuariosTerminales'
import { Box, Tab, Tabs } from '@mui/material'
import { useEffect, useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { useTour } from '@reactour/tour'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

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

const Page = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(21)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const params = useParams()
  const [value, setValue] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <div>
      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '320px' }}>
          <Tabs value={value} onChange={handleChange} aria-label='basic tabs example'>
            <Tab label={TraduccionPages(params)?.Empresa.EmpresaTabs.usuariosWeb} {...a11yProps(0)} />
            <Tab
              label={TraduccionPages(params)?.Empresa.EmpresaTabs.usuariosTerminales}
              {...a11yProps(1)}
              className='step-35'
              onClick={() => {
                setCurrentStep(35)
              }}
            />
          </Tabs>
        </Box>

        <CustomTabPanel value={value} index={0}>
          <AccionPermisoWrapper accionId={ACTION_IDS.USUARIOS_WEB}>
            <UsuariosWeb />
          </AccionPermisoWrapper>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <AccionPermisoWrapper accionId={ACTION_IDS.USUARIOS_TERMINALES}>
            <UsuariosTerminales />
          </AccionPermisoWrapper>
        </CustomTabPanel>
      </Box>
    </div>
  )
}

export default Page
