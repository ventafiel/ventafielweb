'use client'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import { Box, Tab, Tabs } from '@mui/material'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import type { Disponibilidad, Horarios } from '@/types/apps/Reservaciones/OperadoresTypes'
import { GetDisponibilidad } from '@/libs/ReservacionesApi/Empresa_Servicio'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import CrearNuevoActivo from '@/components/Renta/CrearNuevoActivo'

const ActivoPage = dynamic(() => import('@/app/[lang]/(dashboard)/Renta/Configuracion/Activos/page'))
const CategoriasPage = dynamic(() => import('@/app/[lang]/(dashboard)/Renta/Configuracion/Categorias/page'))

type Resultados = {
  horario: Horarios[]
  disponibilidad: Disponibilidad[]
}

const TabConfiguracion = () => {
  const UserInfo = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest: any = UseFidelizacionHook(GetDisponibilidad, UserInfo.empresaId)
  const [value, setValue] = useState('one')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<Resultados | null>(null)
  const [showCrearActivo, setShowCrearActivo] = useState(false)

  const handleChange = (event: SyntheticEvent, newValue: string) => {
    setValue(newValue)
  }

  const handleCreateActivo = () => {
    setShowCrearActivo(true)
  }

  const handleBack = () => {
    setShowCrearActivo(false)
  }

  useEffect(() => {
    setData(DataRequest.data as Resultados)
  }, [DataRequest.data])

  if (showCrearActivo) {
    return <CrearNuevoActivo onBack={handleBack} />
  }

  return (
    <div>
      <TabContext value={value}>
        <Box sx={{ width: '100%' }}>
          <Tabs value={value} onChange={handleChange} textColor="primary" indicatorColor="primary" aria-label="primary tabs example">
            <Tab value="one" label="Activos" />
            <Tab value="two" label="Categorias" className="step-16" />
          </Tabs>
          <TabPanel value="one">
            <ActivoPage onCreateActivo={handleCreateActivo} />
          </TabPanel>
          <TabPanel value="two">
            <CategoriasPage />
          </TabPanel>
        </Box>
      </TabContext>
    </div>
  )
}

export default TabConfiguracion
