import TablaServicios from '@/components/Reservaciones/Configuracion/Servicios-profesionales/TablaServicios'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { Grid } from '@mui/material'
import {GetServices} from '@/libs/ReservacionesApi/Empresa_Servicio'
import { useEffect, useState } from 'react'

const Servicios = () => {

 const InfoUser = JSON.parse(localStorage.getItem('Values')!)
 const DataRequest: any = UseFidelizacionHook(GetServices, InfoUser.empresaId)

 const [Data, SetData] = useState([DataRequest.data])

 useEffect(()=> {
  if(DataRequest.data != null && typeof DataRequest.data === 'object'){
    SetData(...[DataRequest.data.result])
  }
 }, [DataRequest.data])




  return (
    <>
      <Grid item xs={12}>
        <TablaServicios tableData={Data != null ? Data : []} />
      </Grid>
    </>
  )
}

export default Servicios
