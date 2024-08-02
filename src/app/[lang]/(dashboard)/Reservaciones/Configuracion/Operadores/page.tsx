'use client'

// React Imports

import TablaOperadores from '@/components/Reservaciones/Configuracion/Operadores/TablaOperadores'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {GetOperadores} from '@/libs/ReservacionesApi/OperadoresRequest'
import { useEffect, useState } from 'react'


function Operadores() {

  const values = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionHook(GetOperadores,values.empresaId)
  const [Data, SetData] = useState([DataRequest.data])

  useEffect(()=> {
    if(DataRequest.data != null && typeof DataRequest.data === 'object'){
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  console.log(Data)

  return (
    <>
      <TablaOperadores tableData={Data != null ? Data : []} />
    </>
  )
}

export default Operadores
