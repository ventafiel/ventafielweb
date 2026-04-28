'use client'

// React Imports

import TablaOperadores from '@/components/Reservaciones/Configuracion/Operadores/TablaOperadores'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {GetOperadores} from '@/libs/ReservacionesApi/OperadoresRequest'
import { useEffect, useState } from 'react'


/**
 * Pagina de Operadores que prepara datos y estado de carga para la tabla.
 */
function Operadores() {

  const values = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionHook(GetOperadores, values.empresaId)
  const [Data, SetData] = useState<any[]>([])

  useEffect(() => {
    if (Array.isArray(DataRequest.data)) {
      SetData(DataRequest.data)

      return
    }

    SetData([])
  }, [DataRequest.data])

  return (
    <>
      <TablaOperadores tableData={Data != null ? Data : []} isLoading={DataRequest.loading} />
    </>
  )
}

export default Operadores
