'use client'

import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'

import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import Grid from '@mui/material/Grid'

import CustomTabList from '@/components/LineaDeCredito/Provedor/Cliente/TabList'

// import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { getSolicitudTarjetaAccionId } from '@/const/actionIds'
import { usePermissions } from '@/hooks/usePermissions'
import TarjetaCards from './TarjetaCards'
import TarjetaTable from './TarjetaTable'
import Navigation from './Navigation'
import SolicitudTarjetaTab from './SolicitudTarjeta/SolicitudTarjetaTab'
import type { SystemMode } from '@/@core/types'

const Tarjetas = ({ serverMode }: { serverMode: SystemMode }) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const isProveedor = valor.tipoUsuariO === 'p'
  const solicitudAccionId = getSolicitudTarjetaAccionId(isProveedor)
  const { hasPermission } = usePermissions()
  const canSolicitudTarjeta = hasPermission(solicitudAccionId)

  const [visible, setVisible] = useState<boolean>(true)

  const [activeTab, setActiveTab] = useState(
    isProveedor ? 'solicitudTarjeta' : 'misTarjetas'
  )

  const handleChange = (_event: SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  useEffect(() => {
    if (activeTab === 'solicitudTarjeta') {
      setActiveTab('solicitudTarjeta')
    }else{
      setActiveTab('misTarjetas')
    }
  }, [canSolicitudTarjeta, activeTab])

  if (!visible) {
    return (
      <div className='mt-5'>
        <Navigation serverMode={serverMode} />
      </div>
    )
  }

  return (
    <TabContext value={activeTab}>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
            {!isProveedor && <Tab value='misTarjetas' label='Mis tarjetas' className='mr-2' />}
            {/* <AccionPermisoWrapper accionId={solicitudAccionId}> */}
              <Tab value='solicitudTarjeta' label='Solicitud de tarjeta' className='mr-2' />
            {/* </AccionPermisoWrapper> */}
          </CustomTabList>
        </Grid>
        <Grid item xs={12}>
          {!isProveedor && (
            <TabPanel value='misTarjetas' className='p-0'>
              <TarjetaCards />
              <TarjetaTable visible={setVisible} />
            </TabPanel>
          )}
          {/* {canSolicitudTarjeta && ( */}
            <TabPanel value='solicitudTarjeta' className='p-0'>
              <SolicitudTarjetaTab />
            </TabPanel>
          {/* )} */}
        </Grid>
      </Grid>
    </TabContext>
  )
}

export default Tarjetas
