'use client'

import OperadoresComponent from '@/components/Reservaciones/Configuracion/Operadores/OperadoresComponent'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetOperador } from '@/libs/ReservacionesApi/OperadoresRequest'
import type { Disponibilidad, Horarios, OperadoresType, Servicios } from '@/types/apps/Reservaciones/OperadoresTypes'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

//import { GetDisponibilidad } from "@/libs/ReservacionesApi/Empresa_Servicio";

type Resultados = {
  operador: OperadoresType[]
  horario: Horarios[]
  disponibilidad: Disponibilidad[]
  servicios: Servicios[]
}



const AddOperario = () => {
  const parameters = useSearchParams()

  const OrdenID = parameters.get('id')

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  const Params = {
    empresaId: UserInfo.empresaId,
    id: OrdenID
  }

  const DataRequest: any = UseFidelizacionHook(GetOperador, Params)

  //const DataRequestHora:any = UseFidelizacionHook(GetDisponibilidad,UserInfo.empresaId )
  
  
  const [Data, SetData] = useState(DataRequest as Resultados)

  //const [DataHora, SetDataHora] = useState(DataRequest as Resultados)

  useEffect(() => {
    SetData(DataRequest.data as Resultados)
  }, [DataRequest.data])


/*
  useEffect(()=> {
          SetDataHora(DataRequestHora.data as Resultados)
      }, [DataRequestHora.data])*/

      

  return (
    <div>
      <OperadoresComponent
        data={Data.operador != null ? Data.operador[0] : ([] as any)}
        Horarios={Data.horario != null ? Data.horario[0] : {} as Horarios}
        disponibilidad={Data.disponibilidad != null ? Data.disponibilidad[0] : {} as Disponibilidad}
        servicios={Data.servicios != null ? Data.servicios : ([] as any)}
      />
    </div>
  )
}

export default AddOperario
