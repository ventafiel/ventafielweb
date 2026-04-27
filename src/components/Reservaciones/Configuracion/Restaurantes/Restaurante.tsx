'use client'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { GetLocalidades } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { GetReservaciones_Disponible } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { Grid } from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import TablaRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/TablaRestaurante'
import {
  normalizeReservacionesSucursalOptions,
  readReservacionesSucursalContext,
  writeReservacionesSucursalContext,
  type SucursalOption
} from '../Localidades/sucursalContext'

/**
 * Contenedor de la tabla de mesas. Gestiona carga inicial y refresco de datos.
 */
const Restaurante = () => {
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

  const [selectedZonaId, setSelectedZonaId] = useState<number>(0)
  const [data, setData] = useState<any[]>([])

  const zonasRequest = UseFidelizacionHook(GetLocalidades, selectedEmpresaId)
  const mesasRequest = UseFidelizacionHook(GetReservaciones_Disponible, selectedEmpresaId)

  const zonasDisponibles = useMemo(() => {
    return Array.isArray(zonasRequest.data) ? zonasRequest.data : []
  }, [zonasRequest.data])

  const mesasFiltradas = useMemo(() => {
    if (selectedZonaId <= 0) return data

    return data.filter((mesa: any) => {
      const rawZona =
        mesa?.localizacion ??
        mesa?.localizacionId ??
        mesa?.localidadId ??
        mesa?.zonaId ??
        mesa?.ZonaId ??
        mesa?.eventId ??
        0

      const zonaId = Number(rawZona)

      return Number.isFinite(zonaId) && zonaId === selectedZonaId
    })
  }, [data, selectedZonaId])

  /**
   * Carga sucursales activas para usarlas como contexto de empresa al listar mesas.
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
   * Mantiene el contexto de sucursal activo sincronizado para que dialogs hijas reutilicen el mismo EmpresaId.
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

  /**
   * Si cambia la sucursal, limpia la zona seleccionada.
   */
  useEffect(() => {
    setSelectedZonaId(0)
  }, [selectedEmpresaId])

  /**
   * Si la zona seleccionada ya no existe en la sucursal actual, se limpia.
   */
  useEffect(() => {
    if (selectedZonaId <= 0) return

    const zoneStillVisible = zonasDisponibles.some((zona: any) => {
      const zonaId = Number(zona?.ID ?? zona?.id ?? zona?.localidadId ?? 0)

      return Number.isFinite(zonaId) && zonaId === selectedZonaId
    })

    if (!zoneStillVisible) {
      setSelectedZonaId(0)
    }
  }, [selectedZonaId, zonasDisponibles])

  /**
   * Sincroniza la data de mesas cuando cambia la respuesta del hook.
   */
  useEffect(() => {
    setData(Array.isArray(mesasRequest.data) ? mesasRequest.data : [])
  }, [mesasRequest.data])

  const isLoading = mesasRequest.loading || zonasRequest.loading

  return (
    <Grid item xs={12}>
      <TablaRestaurante
        tableData={mesasFiltradas}
        onRefresh={mesasRequest.refresh}
        isLoading={isLoading}
        sucursales={sucursales}
        selectedEmpresaId={selectedEmpresaId}
        setSelectedEmpresaId={setSelectedEmpresaId}
        zonasDisponibles={zonasDisponibles}
        selectedZonaId={selectedZonaId}
        setSelectedZonaId={setSelectedZonaId}
      />
    </Grid>
  )
}

export default Restaurante
