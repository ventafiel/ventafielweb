import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalidades } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import TablaZona from '../Restaurantes/TablaZona'
import { useTour } from '@reactour/tour'

const Localidad = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  const Values = JSON.parse(localStorage.getItem('Values')!)

  const DataRequest = UseFidelizacionHook(GetLocalidades, Values.empresaId)

  const [data, SetData] = useState([DataRequest])

  console.log(data)

  useEffect(() => {
    if (DataRequest.data != null && typeof DataRequest.data === 'object') {
      SetData(...[DataRequest.data])
    }
  }, [DataRequest.data])

  return (
    <>
      <Grid item xs={12}>
        <TablaZona tableData={data != null ? data : []} />
      </Grid>
    </>
  )
}

export default Localidad
