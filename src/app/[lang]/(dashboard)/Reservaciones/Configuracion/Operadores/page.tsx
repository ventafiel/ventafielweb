'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'
import OpcionesConfiguracion from '@/components/Reservaciones/Configuracion/OpcionesConfiguracion'
import TablaOperadores from '@/components/Reservaciones/Configuracion/Operadores/TablaOperadores'

const TiposDeNegocios = dynamic(
  () => import('@/components/Reservaciones/Configuracion/Tipo-de-negocio/TiposDeNegocios')
)

const Servicios = dynamic(() => import('@/components/Reservaciones/Configuracion/Servicios-profesionales/Servicios'))

const tabContentList = (): { [key: string]: ReactElement } => ({
  'tipo-negocios': <TiposDeNegocios />,
  servicios: <Servicios />
})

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

function Operadores() {
  return (
    <>
      <OpcionesConfiguracion tabContentList={tabContentList()} />
      <TablaOperadores tableData={operador} />
    </>
  )
}

export default Operadores
