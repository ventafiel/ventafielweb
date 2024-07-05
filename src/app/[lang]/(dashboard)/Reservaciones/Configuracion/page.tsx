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
const Operadores = dynamic(() => import('@components/Reservaciones/Configuracion/Operadores/TablaOperadores'))

const operador: any[] = [
  {
    Operador: 'Arturo Balaguer',
    WhatsApp: '829-324-5654',
    Cedula: '402-342534-8',
    Puesto: 'Secado',
    Disponibilidad: 'Activo'
  },
  {
    Operador: 'Arturo Balaguer',
    WhatsApp: '829-324-5654',
    Cedula: '402-342534-8',
    Puesto: 'Secado',
    Disponibilidad: 'Activo'
  }
]

// Vars
const tabContentList = (): { [key: string]: ReactElement } => ({
  'tipo-negocios': <TiposDeNegocios />,
  servicios: <Servicios />,
  operadores: <Operadores tableData={operador} />
})

const ConfiguracionReservaciones = () => {
  return (
    <>
      <OpcionesConfiguracion tabContentList={tabContentList()} />
    </>
  )
}

export default ConfiguracionReservaciones
