'use client'

import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'

import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Grid from '@mui/material/Grid'
import { useAtom } from 'jotai'

import CustomTabList from '@/components/LineaDeCredito/Provedor/Cliente/TabList'
<<<<<<< HEAD
=======

// import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
// import { ACTION_IDS } from '@/const/actionIds'
// import { usePermissions } from '@/hooks/usePermissions'
>>>>>>> master
import ClientsTable from '@/components/LineaDeCredito/Provedor/Cliente/ClientsTable'
import FormValidationBasic from '@/components/LineaDeCredito/Provedor/Cliente/FormValidationBasic'
import Navigation from '@/components/LineaDeCredito/Provedor/Cliente/Navigation'
import SolicitudTarjetaTab from '@/components/LineaDeCredito/Cliente/Tarjetas/SolicitudTarjeta/SolicitudTarjetaTab'
import { paramsNavigationLc } from '@/components/LineaDeCredito/Provedor/Cliente/atoms'

export default function CreditLine() {
  const [visible, setTable] = useState<boolean>(true)
  const [activeTab, setActiveTab] = useState('clientes')
  const [params, setClienteId] = useAtom(paramsNavigationLc)
<<<<<<< HEAD
=======
  
  // const { hasPermission } = usePermissions()
  
  // const canSolicitudTarjeta = hasPermission(ACTION_IDS.SOLICITUD_TARJETA_PROVEEDOR)
>>>>>>> master

  const handleChange = (_event: SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  useEffect(() => {
    console.log('Active Tab:', activeTab);

    if (activeTab === 'solicitudTarjeta') {
      setActiveTab('solicitudTarjeta')
    }else{
      setActiveTab('clientes')
    }
  }, [activeTab])

  if (!visible) {
    return (
      <div>
        <FormValidationBasic params={params} />
        <div className='mt-5'>
          <Navigation />
        </div>
      </div>
    )
  }

  return (
    <TabContext value={activeTab}>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
            <Tab value='clientes' label='Clientes' className='mr-2' />
            {/* <AccionPermisoWrapper accionId={ACTION_IDS.SOLICITUD_TARJETA_PROVEEDOR}> */}
              <Tab value='solicitudTarjeta' label='Solicitud de tarjeta' className='mr-2' />
            {/* </AccionPermisoWrapper> */}
          </CustomTabList>
        </Grid>
        <Grid item xs={12}>
          <TabPanel value='clientes' className='p-0'>
            <ClientsTable isTickets={false} setTable={setTable} setClienteId={setClienteId} />
          </TabPanel>
            <TabPanel value='solicitudTarjeta' className='p-0'>
              <SolicitudTarjetaTab filterByCliente={false} />
            </TabPanel>
          {/* {canSolicitudTarjeta && (
          
          )} */}
        </Grid>
      </Grid>
    </TabContext>
  )
}
