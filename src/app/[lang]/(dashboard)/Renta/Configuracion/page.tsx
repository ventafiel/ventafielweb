'use client'

import ConfiguracionTipoNegocio from '@/components/Reservaciones/AddTipoNegocio/ConfiguracionTipoNegocio'
//import TabServicios from '@/components/Reservaciones/Configuracion/TabServicios'
//import TabServiciosEmpresarial from '@/components/Reservaciones/Configuracion/TabServicosEmpresarial'
import { useTour } from '@reactour/tour'
import { useEffect } from 'react'
import TabConfiguracion from '../components/Tab/TabConfiguracion'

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
    if(UserInfo != undefined)
    switch (UserInfo) {
      case 0:
        return <TabConfiguracion></TabConfiguracion>
    //   case 1:
    //     return <TabServicios></TabServicios>
    //   case 2:
    //     return <TabServiciosEmpresarial></TabServiciosEmpresarial>
    }
    else 
    return <ConfiguracionTipoNegocio />

  }

  return handlerTabs()
}

export default ConfiguracionReservaciones
