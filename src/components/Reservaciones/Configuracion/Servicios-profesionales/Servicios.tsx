import TablaServicios from '@/components/Reservaciones/Configuracion/Servicios-profesionales/TablaServicios'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { Grid } from '@mui/material'
import {GetServices} from '@/libs/ReservacionesApi/Empresa_Servicio'
import { useEffect, useState } from 'react'

/**
 * Contenedor de Servicios profesionales. Carga datos y los pasa a la tabla.
 */
const Servicios = () => {

 const InfoUser = JSON.parse(localStorage.getItem('Values')!)
 const DataRequest: any = UseFidelizacionHook(GetServices, InfoUser.empresaId)

 const [Data, SetData] = useState<any[]>([])

 useEffect(()=> {
  if(Array.isArray(DataRequest.data?.result)){
    SetData(DataRequest.data.result)

    return
  }

  SetData([])
 }, [DataRequest.data])




  return (
    <>
      <Grid item xs={12}>
        <TablaServicios tableData={Data != null ? Data : []} isLoading={DataRequest.loading} />
      </Grid>
    </>
  )
}

export default Servicios
