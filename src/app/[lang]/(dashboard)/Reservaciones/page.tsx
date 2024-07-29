'use client'
import { Grid } from '@mui/material'
import ReservacionesListTable from '../../../../components/Reservaciones/Listas/ReservacionesListTable'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import {GetReservaciones} from "@/libs/ReservacionesApi/ReservacionesRequest"
import { useEffect, useState } from 'react'
import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'

// Type Imports
export default function ListadoReservaciones() {

  const InfoUser = JSON.parse(localStorage.getItem("Values")!)
  const DataRequest: any = UseFidelizacionHook(GetReservaciones, InfoUser.empresaId)
  const [Data, SetData] = useState(...[DataRequest as ReservacionesType])
  
  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data as ReservacionesType])
    }
  }, [DataRequest.data])
  

  console.log(Data)

 localStorage.setItem("Tipo_negocio_Reservas", (Data.tipoNegocio != null ? Data.tipoNegocio.toString() : '0'))

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <ReservacionesListTable tableData={Data != null ? Data : []} tipo_negocio={Data.tipoNegocio} />
        </Grid>
      </Grid>
    </div>
  )
}
