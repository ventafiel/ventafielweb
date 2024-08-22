'use client'

import Articulos from '@/components/Reservaciones/Configuracion/TabArticulos'
import TabServicios from '@/components/Reservaciones/Configuracion/TabServicios'


const ConfiguracionReservaciones = () => {

  const UserInfo = JSON.parse(localStorage.getItem("TipoNegocio")!)

  return (
    (UserInfo == 0 ? 
    <Articulos></Articulos>
    :
    <TabServicios></TabServicios>
    )
  )
}

export default ConfiguracionReservaciones
