'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports

// Component Imports
import OpcionesConfiguracion from '@/components/Reservaciones/Configuracion/OpcionesConfiguracion'

const TiposDeNegocios = dynamic(() => import('@components/Reservaciones/Configuracion/Vistas/TiposDeNegocios'))
const Servicios = dynamic(() => import('@components/Reservaciones/Configuracion/Vistas/Servicios'))
const Operadores = dynamic(() => import('@components/Reservaciones/Configuracion/Vistas/Operadores'))

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
  'tipo-negocios': <TiposDeNegocios />,
  servicios: <Servicios />,
  operadores: <Operadores />
})

const ConfiguracionReservaciones = () => {
  return (
    <>
      <OpcionesConfiguracion tabContentList={tabContentList()} />
    </>
  )
}

export default ConfiguracionReservaciones
