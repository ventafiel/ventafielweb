'use client'

// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// MUI Imports

// Component Imports
import OpcionesConfiguracion from '@/components/Reservaciones/Configuracion/OpcionesConfiguracion'
import Option from '@/components/Reservaciones/Configuracion/Option'

const TiposDeNegocios = dynamic(
  () => import('@/components/Reservaciones/Configuracion/Tipo-de-negocio/TiposDeNegocios')
)

const Restaurante = dynamic(() => import('@/components/Reservaciones/Configuracion/Restaurantes/Restaurante'))

const Servicios = dynamic(() => import('@/components/Reservaciones/Configuracion/Servicios-profesionales/Servicios'))

const EmpresaServicios = dynamic(
  () => import('@/components/Reservaciones/Configuracion/Empresas-de-servicios/EmpresaServicios')
)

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
  restaurante: <Restaurante />,
  servicios: <Servicios />,
  empresaServicios: <EmpresaServicios />,
  operadores: <Operadores tableData={operador} />
})

const ConfiguracionReservaciones = () => {
  return (
    <>
      <Option>
        <OpcionesConfiguracion tabContentList={tabContentList()} />
      </Option>
    </>
  )
}

export default ConfiguracionReservaciones
