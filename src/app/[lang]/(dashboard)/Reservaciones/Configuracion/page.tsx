'use client'

import Articulos from '@/components/Reservaciones/Configuracion/TabArticulos'
import TabServicios from '@/components/Reservaciones/Configuracion/TabServicosEmpresarial'


const ConfiguracionReservaciones = () => {

  const UserInfo = JSON.parse(localStorage.getItem("TipoNegocio")!)

  return (
    (Number(UserInfo) == 0 ? 
    <Articulos></Articulos>
    :
    <TabServicios></TabServicios>
    )
  )
}

export default ConfiguracionReservaciones
