import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalidades } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import TablaZona from '../Restaurantes/TablaZona'

/**
 * Contenedor de Zonas. Consume el hook de datos y prepara la tabla.
 */
const Localidad = () => {
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = UseFidelizacionHook(GetLocalidades, Values.empresaId)

  const [data, SetData] = useState<any[]>([])

  useEffect(() => {
    if (Array.isArray(DataRequest.data)) {
      SetData(DataRequest.data)

      return
    }

    SetData([])
  }, [DataRequest.data])

  return (
    <>
      <Grid item xs={12}>
        <TablaZona tableData={data != null ? data : []} onRefresh={DataRequest.refresh} isLoading={DataRequest.loading} />
      </Grid>
    </>
  )
}

export default Localidad
