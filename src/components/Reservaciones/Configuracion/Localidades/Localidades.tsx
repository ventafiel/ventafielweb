'use client'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { GetLocalidades } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { Grid } from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import TablaZona from '../Restaurantes/TablaZona'
import {
  normalizeReservacionesSucursalOptions,
  readReservacionesSucursalContext,
  writeReservacionesSucursalContext,
  type SucursalOption
} from './sucursalContext'

/**
 * Contenedor de Zonas. Consume el hook de datos y prepara la tabla.
 */
const Localidad = () => {
  const Values = JSON.parse(localStorage.getItem('Values') ?? '{}')

  const storedContext = readReservacionesSucursalContext()

  const fallbackContext = useMemo(
    () => ({
      empresaId: Number(Values.empresaId),
      rnc: Values?.rnc,
      nombre: Values?.empresaName ?? Values?.empresa ?? Values?.nombreEmpresa ?? 'Sucursal principal'
    }),
    [Values?.empresa, Values?.empresaId, Values?.empresaName, Values?.nombreEmpresa, Values?.rnc]
  )

  const [sucursales, setSucursales] = useState<SucursalOption[]>([])

  const [selectedEmpresaId, setSelectedEmpresaId] = useState<number>(
    storedContext?.empresaId ?? fallbackContext.empresaId
  )

  const DataRequest = UseFidelizacionHook(GetLocalidades, selectedEmpresaId)

  const [data, setData] = useState<any[]>([])

  /**
   * Carga sucursales disponibles para usarlas como contexto activo de zonas.
   */
  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({
          rnc: fallbackContext.rnc,
          status: 'ACT'
        })

        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions(response, fallbackContext))
      } catch {
        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions([], fallbackContext))
      }
    }

    void loadSucursales()

    return () => {
      isMounted = false
    }
  }, [fallbackContext])

  /**
   * Guarda el contexto activo para que dialogs y pantallas hijas reutilicen el mismo EmpresaId.
   */
  useEffect(() => {
    const selectedSucursal = sucursales.find(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (selectedSucursal) {
      writeReservacionesSucursalContext(selectedSucursal)
    }
  }, [selectedEmpresaId, sucursales])

  /**
   * Si la sucursal seleccionada deja de existir en la lista, usa la primera disponible.
   */
  useEffect(() => {
    if (sucursales.length === 0) return

    const isCurrentVisible = sucursales.some(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (!isCurrentVisible) {
      setSelectedEmpresaId(sucursales[0].empresaId)
    }
  }, [selectedEmpresaId, sucursales])

  useEffect(() => {
    setData(Array.isArray(DataRequest.data) ? DataRequest.data : [])
  }, [DataRequest.data])

  return (
    <Grid item xs={12}>
      <TablaZona
        tableData={data}
        onRefresh={DataRequest.refresh}
        isLoading={DataRequest.loading}
        sucursales={sucursales}
        selectedEmpresaId={selectedEmpresaId}
        setSelectedEmpresaId={setSelectedEmpresaId}
      />
    </Grid>
  )
}

export default Localidad
