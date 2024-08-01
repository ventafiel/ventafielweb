import TablaRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/TablaRestaurante'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetReservaciones_Disponible } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { Grid } from '@mui/material'
import { useEffect, useState } from 'react'

const Restaurante = () => {

  const Values = JSON.parse(localStorage.getItem("Values")!)

  const DataRequest = UseFidelizacionHook(GetReservaciones_Disponible,Values.empresaId)

  const [data, SetData] = useState([DataRequest])

  useEffect(()=> {
    if(DataRequest.data != null && typeof DataRequest.data === 'object' ){
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  console.log(DataRequest )

  return (
    <>
      <Grid item xs={12}>
        <TablaRestaurante tableData={data != null ? data : []} />
      </Grid>
    </>
  )
}

export default Restaurante
