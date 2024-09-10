'use client'

import Articulos from '@/components/Reservaciones/Configuracion/TabArticulos'
import TabServicios from '@/components/Reservaciones/Configuracion/TabServicios'
import TabServiciosEmpresarial from '@/components/Reservaciones/Configuracion/TabServicosEmpresarial'
import { useTour } from '@reactour/tour'
import { useEffect } from 'react'

const ConfiguracionReservaciones = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(6)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const UserInfo = JSON.parse(localStorage.getItem('TipoNegocio')!)

  const handlerTabs = () => {
    switch (UserInfo) {
      case 0:
        return <Articulos></Articulos>
      case 1:
        return <TabServicios></TabServicios>
      case 2:
        return <TabServiciosEmpresarial></TabServiciosEmpresarial>
    }
  }

  return handlerTabs()
}

export default ConfiguracionReservaciones
