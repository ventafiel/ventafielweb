import TablaRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/TablaRestaurante'
import { GetReservaciones_Disponible } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { Grid } from '@mui/material'
import { useCallback, useEffect, useState } from 'react'

/**
 * Contenedor de la tabla de mesas. Gestiona carga inicial y refresco de datos.
 */
const Restaurante = () => {
  const Values = JSON.parse(localStorage.getItem('Values')!)
  const [data, SetData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  /**
   * Obtiene mesas disponibles para la empresa actual y actualiza el estado local.
   */
  const DataRequest = useCallback(async () => {
    setIsLoading(true)

    try {
      const res = await GetReservaciones_Disponible(Values.empresaId)

      SetData(Array.isArray(res) ? res : [])
    } finally {
      setIsLoading(false)
    }
  }, [Values.empresaId])

  useEffect(() => {
    DataRequest()
  }, [DataRequest])

  return (
    <>
      <Grid item xs={12}>
        <TablaRestaurante tableData={data != null ? data : []} onRefresh={DataRequest} isLoading={isLoading} />
      </Grid>
    </>
  )
}

export default Restaurante
