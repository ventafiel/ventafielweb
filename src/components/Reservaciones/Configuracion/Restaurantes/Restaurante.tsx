import TablaRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/TablaRestaurante'
import { GetReservaciones_Disponible } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { Grid } from '@mui/material'
import { useEffect, useState } from 'react'

const Restaurante = () => {
  const Values = JSON.parse(localStorage.getItem('Values')!)
  const [data, SetData] = useState([])

  const DataRequest = async () => {
    const res = await GetReservaciones_Disponible(Values.empresaId)

    SetData(...[res])
  }

  useEffect(() => {
    DataRequest()
  }, [Values.empresaId])

  return (
    <>
      <Grid item xs={12}>
        <TablaRestaurante tableData={data != null ? data : []} onRefresh={DataRequest} />
      </Grid>
    </>
  )
}

export default Restaurante
