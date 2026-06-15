'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { SyntheticEvent, ReactElement } from 'react'

// MUI Imports
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Grid from '@mui/material/Grid'

// Component Imports
import CustomTabList from '@/components/LineaDeCredito/Provedor/Cliente/TabList'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import { usePermissions } from '@/hooks/usePermissions'

interface props {
  tabContentList: { [key: string]: ReactElement }
}

export default function ButtonNavigation({ tabContentList }: props) {
  const [activeTab, setActiveTab] = useState('tarjetaHabiente')
  const { hasPermission } = usePermissions()
  const canSolicitudTarjeta = hasPermission(ACTION_IDS.SOLICITUD_TARJETA_PROVEEDOR)

  const handleChange = (event: SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  useEffect(() => {
    if (!canSolicitudTarjeta && activeTab === 'solicitudTarjeta') {
      setActiveTab('tarjetaHabiente')
    }
  }, [canSolicitudTarjeta, activeTab])

  return (
    <div>
      <TabContext value={activeTab}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
              <Tab value='tarjetaHabiente' label='Tarjeta Habiente' className='mr-2' />
              <Tab value='tarjeta' label='Tarjeta' className='mr-2' />
              <AccionPermisoWrapper accionId={ACTION_IDS.SOLICITUD_TARJETA_PROVEEDOR}>
                <Tab value='solicitudTarjeta' label='Solicitud de tarjeta' className='mr-2' />
              </AccionPermisoWrapper>
              <Tab value='recargas' label='Recargas' className='mr-2' />
              <Tab value='consumo' label='Consumos' className='mr-2' />
              <Tab value='ResumenConsumos' label='Resumen de Consumos' className='mr-2' />
              <Tab value='tickets' label='Tickets' className='mr-2' />
              <Tab value='estadoCuenta' label='Estado de Cuenta' className='mr-2' />
              <Tab value='Auditoria' label='Auditoria' />
            </CustomTabList>
          </Grid>
          <Grid item xs={12}>
            <TabPanel value={activeTab} className='p-0'>
              {activeTab === 'solicitudTarjeta' && !canSolicitudTarjeta
                ? null
                : tabContentList[activeTab]}
            </TabPanel>
          </Grid>
        </Grid>
      </TabContext>
    </div>
  )
}
