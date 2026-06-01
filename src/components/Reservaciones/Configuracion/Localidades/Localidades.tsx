'use client'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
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

  const sucursalIdParaConsulta = selectedEmpresaId

  /**
   * Consulta zonas usando empresa raiz y sucursal opcional.
   *
   * Esto evita perder registros cuando la zona se guarda con
   * `EmpresaId = empresa raiz` y `SucursalId = sucursal seleccionada`.
   */
  const DataRequest = UseFidelizacionHook(GetLocalidades, {
    empresaId: fallbackContext.empresaId,
    ...(sucursalIdParaConsulta ? { sucursalId: sucursalIdParaConsulta } : {})
  })

  /**
   * Filtra las zonas para mostrar únicamente las que pertenecen a la sucursal
   * seleccionada. Cuando el backend incluye zonas ligadas a la empresa principal
   * en una consulta de sucursal hija, priorizamos `SucursalId` para evitar mezclar
   * registros de la sucursal 1311 con la sucursal 2502 en la misma tabla.
   */
  const filteredData = useMemo(() => {
    const rows = Array.isArray(DataRequest.data) ? DataRequest.data : []

    if (rows.length === 0) return []

    const selectedId = Number(selectedEmpresaId)

    return rows.filter((row: any) => {
      const rowSucursalId = Number(row?.SucursalId ?? row?.sucursalId ?? row?.SucursalID ?? 0)
      const rowEmpresaId = Number(row?.EmpresaId ?? row?.empresaId ?? row?.empresaid ?? 0)

      if (rowSucursalId > 0) return rowSucursalId === selectedId

      return rowEmpresaId === selectedId
    })
  }, [DataRequest.data, fallbackContext.empresaId, selectedEmpresaId])

  /**
   * Carga sucursales disponibles para usarlas como contexto activo de zonas.
   */
  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: fallbackContext.empresaId })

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

  return (
    <Grid item xs={12}>
      <TablaZona
        tableData={filteredData}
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
