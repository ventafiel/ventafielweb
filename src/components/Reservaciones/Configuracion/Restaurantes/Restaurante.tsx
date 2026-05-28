'use client'

import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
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
 * Componente contenedor de la pantalla de configuración de mesas/restaurantes.
 *
 * Gestiona el contexto de sucursal seleccionado, carga las zonas disponibles,
 * obtiene las mesas asociadas a la sucursal actual y aplica el filtrado por zona
 * antes de enviar la información al componente `TablaRestaurante`.
 *
 * @returns Elemento JSX con la tabla de restaurantes/mesas configurada.
 */
const Restaurante = () => {
  /**
   * Valores persistidos del usuario o empresa activa almacenados en `localStorage`.
   *
   * Se utilizan como base para construir el contexto por defecto de la sucursal
   * cuando no existe un contexto previo de reservaciones guardado.
   */
  const Values = JSON.parse(localStorage.getItem('Values') ?? '{}')

  /**
   * Contexto de sucursal previamente seleccionado para el módulo de reservaciones.
   *
   * Permite mantener sincronizada la sucursal activa entre componentes relacionados
   * del módulo, como diálogos, tablas y formularios hijos.
   */
  const storedContext = readReservacionesSucursalContext()

  /**
   * Contexto de sucursal por defecto construido a partir de los datos persistidos
   * de la empresa activa.
   *
   * @remarks
   * Se memoriza para evitar reconstrucciones innecesarias y para usarlo como
   * respaldo cuando no hay una sucursal seleccionada previamente.
   */
  const fallbackContext = useMemo(
    () => ({
      empresaId: Number(Values.empresaId),
      rnc: Values?.rnc,
      nombre: Values?.empresaName ?? Values?.empresa ?? Values?.nombreEmpresa ?? 'Sucursal principal'
    }),
    [Values?.empresa, Values?.empresaId, Values?.empresaName, Values?.nombreEmpresa, Values?.rnc]
  )

  /**
   * Lista de sucursales disponibles normalizadas para el módulo de reservaciones.
   */
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])

  /**
   * Identificador de la empresa/sucursal actualmente seleccionada.
   */
  const [selectedEmpresaId, setSelectedEmpresaId] = useState<number>(
    storedContext?.empresaId ?? fallbackContext.empresaId
  )

  /**
   * Identificador de la zona seleccionada para filtrar las mesas mostradas.
   */
  const [selectedZonaId, setSelectedZonaId] = useState<number>(0)

  /**
   * Data original de mesas recibida desde la API antes de aplicar filtros locales.
   */
  const [data, setData] = useState<any[]>([])

  const sucursalIdParaConsulta = selectedEmpresaId

  /**
   * Hook encargado de obtener las zonas/localidades de la sucursal seleccionada.
   */
  const zonasRequest = UseFidelizacionHook(GetLocalidades, {
    empresaId: fallbackContext.empresaId,
    ...(sucursalIdParaConsulta ? { sucursalId: sucursalIdParaConsulta } : {})
  })

  /**
   * Hook encargado de obtener las mesas disponibles de la sucursal seleccionada.
   */
  /**
   * Observe: siempre enviamos `empresaId` (empresa raíz) al endpoint y solo
   * añadimos `sucursalId` cuando se requiere filtrar por una sucursal concreta.
   * Esto mantiene el contrato del backend y evita confundir `empresaid` con
   * `sucursalId` en las consultas.
   */
  const mesasRequest = UseFidelizacionHook(GetReservaciones_Disponible, {
    empresaId: fallbackContext.empresaId,
    ...(sucursalIdParaConsulta ? { sucursalId: sucursalIdParaConsulta } : {})
  })

  /**
   * Lista normalizada de zonas disponibles a partir de la respuesta del hook.
   *
   * @returns Arreglo de zonas/localidades disponibles para la sucursal actual.
   */
  const zonasDisponibles = useMemo(() => {
    const response = zonasRequest.data as any

    if (Array.isArray(response)) return response
    if (Array.isArray(response?.localidad)) return response.localidad
    if (Array.isArray(response?.Localidad)) return response.Localidad

    return []
  }, [zonasRequest.data])

  /**
   * Lista de mesas filtradas por la zona seleccionada.
   *
   * Si no existe una zona seleccionada, retorna la data completa de mesas.
   *
   * @returns Arreglo de mesas visibles según el filtro actual de zona.
   */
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
   * Carga las sucursales activas y las normaliza para usarlas como contexto
   * de empresa al listar y administrar mesas.
   */
  useEffect(() => {
    let isMounted = true

    /**
     * Obtiene las sucursales activas asociadas al RNC del contexto base.
     *
     * @returns Promesa que finaliza al sincronizar el estado de sucursales.
     */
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
   * Mantiene sincronizado el contexto activo de sucursal para que los componentes
   * hijos reutilicen el mismo `EmpresaId` seleccionado.
   */
  useEffect(() => {
    const selectedSucursal = sucursales.find(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (selectedSucursal) {
      writeReservacionesSucursalContext(selectedSucursal)
    }
  }, [selectedEmpresaId, sucursales])

  /**
   * Verifica que la sucursal seleccionada siga existiendo en la lista cargada.
   *
   * Si la sucursal actual ya no está disponible, selecciona automáticamente
   * la primera sucursal visible.
   */
  useEffect(() => {
    if (sucursales.length === 0) return

    const isCurrentVisible = sucursales.some(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (!isCurrentVisible) {
      setSelectedEmpresaId(sucursales[0].empresaId)
    }
  }, [selectedEmpresaId, sucursales])

  /**
   * Limpia la zona seleccionada cada vez que cambia la sucursal activa.
   */
  useEffect(() => {
    setSelectedZonaId(0)
  }, [selectedEmpresaId])

  /**
   * Valida que la zona seleccionada siga existiendo dentro de la sucursal actual.
   *
   * Si la zona ya no está disponible, limpia el filtro para evitar mostrar datos
   * inconsistentes o de una sucursal anterior.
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
   * Sincroniza la data local de mesas cuando cambia la respuesta del hook.
   */
  useEffect(() => {
    setData(Array.isArray(mesasRequest.data) ? mesasRequest.data : [])
  }, [mesasRequest.data])

  /**
   * Indica si la tabla debe mostrar estado de carga por consultas de mesas o zonas.
   */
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
