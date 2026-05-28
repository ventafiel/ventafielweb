'use client'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'

// Third-party imports
import classnames from 'classnames'

// Types Imports
import type { SidebarLeftProps, CalendarFiltersType } from '@/types/apps/Reservaciones/calendarTypes'

// Styled Component Imports

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalidades } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'
import { GetServices } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { useTour } from '@reactour/tour'
import { MenuItem } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { GetOperadoresFiltro } from '@/libs/ReservacionesApi/OperadoresRequest'

/**
 * Estructura de servicios usados como fuente de filtros del sidebar.
 */
type ServicesFilresTypes = {
  result?: {
    Id: number
    Nombre: string
  }[]
}

/**
 * Datos de operadores usados para construir el filtro de operadores del sidebar.
 */
type Operadores = {
  operadores?: { OperadorId: number; Operador: string; ServicioId: number }[]
  operadoresFiltro?: { OperadorId: number; Operador: string; ServicioId: number }[]
}

/**
 * Panel lateral para filtros y acciones rápidas del calendario de reservaciones.
 * Las zonas se filtran automáticamente según la sucursal activa (`selectedSucursalId`).
 */
const SidebarLeft = (props: SidebarLeftProps) => {
  const { setCurrentStep } = useTour()
  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

    // Props
  const {
    mdAbove,
    leftSidebarOpen,
    calendars,
    handleSelectEvent,
    handleAllCalendars,
    handleCalendarsUpdate,
    handleLeftSidebarToggle,
    handleAddEventSidebarToggle,
    handlerFilterOperador,

    // Props de sucursal
    selectedSucursalId,
    isRenta
  } = props

  const TipoNegocio = JSON.parse(localStorage.getItem('TipoNegocio')!)
  const isServiciosProfesionales = Number(TipoNegocio) === 2

  const servicesRequestParams = useMemo(() => {
    if (!isServiciosProfesionales) return UserInfo.empresaId

    return {
      empresaId: UserInfo.empresaId,
      sucursalId: selectedSucursalId > 0 ? selectedSucursalId : undefined
    }
  }, [UserInfo.empresaId, isServiciosProfesionales, selectedSucursalId])

  const operatorsRequestParams = useMemo(() => {
    if (!isServiciosProfesionales) return UserInfo.empresaId

    return {
      empresaId: UserInfo.empresaId,
      sucursalId: selectedSucursalId > 0 ? selectedSucursalId : undefined
    }
  }, [UserInfo.empresaId, isServiciosProfesionales, selectedSucursalId])

  /**
   * Consulta las localidades de la sucursal activa.
   * Cuando `selectedSucursalId` cambia, el hook vuelve a disparar la petición
   * y las zonas del sidebar se actualizan automáticamente.
   */
  const DataLocalidades: any = UseFidelizacionHook(GetLocalidades, selectedSucursalId)

    /**
   * Hook de consulta para servicios visibles en filtros de calendarios de servicios.
   */
  const RequestServicios: any = UseFidelizacionHook(GetServices, servicesRequestParams)

    /**
   * Hook de consulta para operadores asociados a servicios.
   */
  const OperadoresData: any = UseFidelizacionHook(GetOperadoresFiltro, operatorsRequestParams)

  const [Data, SetData] = useState([] as ZonaType[])
  const [DataServicios, SetDataServicios] = useState([] as ServicesFilresTypes)
  const [Operador, SetOperador] = useState(...[OperadoresData.data as Operadores])
  const [selectedOperadorFilter, setSelectedOperadorFilter] = useState<number>(0)
  const initializedViewAllRef = useRef(false)

  /**
   * Normaliza el estado de habilitación de una zona para soportar respuestas heterogéneas.
   */
  const isZoneEnabled = (zone: any) => {
    const value = zone?.isEnable ?? zone?.IsEnable ?? zone?.enable ?? zone?.Enable

    return value === true || value === 1 || value === '1' || String(value).toLowerCase() === 'true'
  }

    /**
   * Hook derivado que conserva únicamente zonas habilitadas para el modo restaurante.
   *
   * Se usa como fuente única de checkboxes para evitar que se filtren
   * eventos por zonas inactivas desde el sidebar.
   */
  const enabledRestaurantZones = useMemo(() => Data.filter(isZoneEnabled), [Data])

  /**
   * Sincroniza zonas y servicios cuando cambian los datos del hook o la sucursal.
   * Al cambiar de sucursal también reinicia los filtros seleccionados para evitar
   * mostrar checkboxes activos de zonas que ya no pertenecen a la nueva sucursal.
   */
  useEffect(() => {
    SetData(...[DataLocalidades.data])
    SetDataServicios(...[RequestServicios.data])
    setSelectedOperadorFilter(0)

    // Reiniciar ref para que al cargar la nueva sucursal se active "Ver todos" de nuevo.
    initializedViewAllRef.current = false
  }, [DataLocalidades.data, RequestServicios.data, OperadoresData.data, selectedSucursalId])

  useEffect(() => {
    const operadoresData = (OperadoresData.data as Operadores) ?? {}

    SetOperador({
      ...operadoresData,
      operadoresFiltro: operadoresData.operadores ?? []
    })
  }, [OperadoresData.data])

  // Reaplica el filtro actual cuando cambia el dataset para evitar estado visual desalineado.
  useEffect(() => {
    handlerFilterOperador(selectedOperadorFilter)
  }, [selectedOperadorFilter, handlerFilterOperador, calendars.allEvents.length])

  useEffect(() => {
    if (!isServiciosProfesionales) return

    if (selectedSucursalId === 0) {
      setSelectedOperadorFilter(0)
      handlerFilterOperador(0)
    }
  }, [isServiciosProfesionales, selectedSucursalId, handlerFilterOperador])

  /**
   * Activa "Ver todos" automáticamente la primera vez que hay zonas/servicios disponibles
   * para la sucursal activa, o tras un cambio de sucursal.
   */
  useEffect(() => {
    if (initializedViewAllRef.current) return

    const hasRestaurantOptions = TipoNegocio == 0 && enabledRestaurantZones.length > 0
    const hasServicesOptions = TipoNegocio != 0 && (DataServicios.result?.length ?? 0) > 0

    if (hasRestaurantOptions || hasServicesOptions) {
      handleAllCalendars(true)
      initializedViewAllRef.current = true
    }
  }, [TipoNegocio, enabledRestaurantZones.length, DataServicios.result?.length, handleAllCalendars])

  // Activa "Ver todos" automáticamente en modo Renta al cargar o cambiar de sucursal
  useEffect(() => {
    if (!isRenta) return

    let rentaCatalogLocal: any[] = []
    
    try {
      const raw = localStorage.getItem('RentaCatalog')
      
      rentaCatalogLocal = raw ? JSON.parse(raw) : []
    } catch {}

    if (rentaCatalogLocal.length > 0) {
      handleAllCalendars(true)
    }
  }, [isRenta, handleAllCalendars, selectedSucursalId])

  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones

  

  // Nota: el renderizado del sidebar de Renta se hace en el bloque de `if (isRenta)`
  // Las variables de catálogo de renta se mantienen en estado (`rentaCatalog`) y
  // se usan directamente cuando se muestra el UI específico de Renta.

  // Si estamos en el calendario de Renta, mostramos un sidebar simplificado
  if (isRenta) {
    // Lee el catálogo de renta desde localStorage (lo escribe la página de Renta)
    let rentaCatalogLocal: any[] = []

    try {
      const raw = localStorage.getItem('RentaCatalog')
      
      rentaCatalogLocal = raw ? JSON.parse(raw) : []
    } catch {
      rentaCatalogLocal = []
    }

    let rentaCategorias = rentaCatalogLocal.filter((item: any) => String(item?.type ?? '') === 'categoria')
    let rentaActivos = rentaCatalogLocal.filter((item: any) => String(item?.type ?? '') === 'activo')

    // Fallback: si no hay catálogo en localStorage, derivar categorías y activos
    // a partir de los eventos cargados en memoria (`calendars.allEvents`).
    if ((rentaCatalogLocal?.length ?? 0) === 0) {
      const eventos = calendars.allEvents ?? []

      const categoriasSet = new Set<string>()
      const activosMapFallback = new Map<number, any>()

      eventos.forEach((ev: any) => {
        const cat = String(ev?.extendedProps?.calendar ?? ev?.categoria ?? ev?.eventType ?? '').trim()

        if (cat) categoriasSet.add(cat)

        const activoId = Number(ev?.articulo ?? ev?.eventId ?? ev?.extendedProps?.articulo ?? 0)
        const activoNombre = String(ev?.extendedProps?.activoNombre ?? ev?.title ?? ev?.extendedProps?.calendar ?? '').trim()

        if (Number.isFinite(activoId) && activoId > 0 && activoNombre) {
          activosMapFallback.set(activoId, { type: 'activo', Id: activoId, Nombre: activoNombre })
        }
      })

      rentaCategorias = [...categoriasSet].map(n => ({ type: 'categoria', Nombre: n }))
      rentaActivos = [...activosMapFallback.values()]
    }

    return (
      <Drawer
        open={leftSidebarOpen}
        onClose={handleLeftSidebarToggle}
        variant={mdAbove ? 'permanent' : 'temporary'}
        ModalProps={{
          disablePortal: true,
          disableAutoFocus: true,
          disableScrollLock: true,
          keepMounted: true
        }}
        className={classnames('block step-3', { static: mdAbove, absolute: !mdAbove })}
        PaperProps={{
          className: classnames('items-start is-[220px] shadow-none rounded-s-[6px] bg-background', {
            static: mdAbove,
            absolute: !mdAbove
          })
        }}
        sx={{
          zIndex: 3,
          '& .MuiDrawer-paper': {
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
            zIndex: mdAbove ? 2 : 'drawer'
          },
          '& .MuiBackdrop-root': {
            borderRadius: 1,
            position: 'absolute'
          }
        }}
      >
        <div className='is-full p-3 pb-2'>
          <div className='flex flex-col gap-2'>
            <Button
              fullWidth
              variant='contained'
              size='small'
              onClick={() => {
                handleSelectEvent(null)
                handleAddEventSidebarToggle()
              }}
              startIcon={<i className='tabler-plus text-sm' />}
              className='step-4 justify-center text-sm px-3 py-1.5'
            >
              Crear Renta
            </Button>

            <Divider className='my-2' />

            <div className='flex flex-col p-2'>
              <Typography variant='subtitle2' className='font-medium mb-2'>Event Filters</Typography>

              <FormControlLabel
                className='mbe-1'
                label='View All'
                control={
                  <Checkbox
                    color='secondary'
                    checked={
                      rentaCatalogLocal.length > 0 && calendars.selectedCalendars.length === rentaCatalogLocal.length
                    }
                    onChange={e => handleAllCalendars(e.target.checked)}
                  />
                }
              />

              <div className='mt-2'>
                {rentaCategorias.length > 0 ? (
                  rentaCategorias.map((item: any) => (
                    <FormControlLabel
                      className='mbe-1'
                      key={`categoria-${item.Nombre}`}
                      label={item.Nombre}
                      control={
                        <Checkbox
                          color='secondary'
                          checked={calendars.selectedCalendars.indexOf(item.Nombre as CalendarFiltersType) > -1}
                          onChange={() => handleCalendarsUpdate(item.Nombre)}
                        />
                      }
                    />
                  ))
                ) : null}
              </div>

              {rentaActivos.length > 0 && <Divider className='my-2' />}

              <div className='mt-2'>
                {rentaActivos.length > 0 ? (
                  rentaActivos.map((item: any) => {
                    const id = Number(item?.Id ?? item?.id ?? 0)

                    return (
                      <FormControlLabel
                        className='mbe-1'
                        key={`activo-${id}-${item.Nombre}`}
                        label={item.Nombre}
                        control={
                          <Checkbox
                            color='secondary'
                            checked={((calendars as any).selectedCategoryIds ?? []).indexOf(id) > -1}
                            onChange={() => handleCalendarsUpdate(id)}
                          />
                        }
                      />
                    )
                  })
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </Drawer>
    )
  }

  // Nota: la UI de filtros de Renta estaba aquí en comentarios. Si es necesario
  // restaurarla, usar `rentaCatalog` desde `localStorage` o pasar los datos via props.
  const HandlerClickEvent = (Nombre: string, Id: number) => {
    handleCalendarsUpdate(Nombre)

    SetOperador(prev => {
      const operadoresBase = prev?.operadores ?? []
      const operadoresFiltro = operadoresBase.filter(x => x.ServicioId == Id)

      return { ...prev, operadoresFiltro }
    })
  }

  localStorage.setItem('Localidades', JSON.stringify(DataLocalidades.data ?? []))
  localStorage.setItem('Servicios', JSON.stringify(DataServicios.result ?? []))

    /**
   * Renderiza dinámicamente los filtros por tipo de negocio.
   * - Restaurante: solo zonas habilitadas.
   * - Servicios: catálogo completo de servicios.
   */
  const renderFilters =
    TipoNegocio == 0
      ? enabledRestaurantZones?.map(x => {
          return (
            <FormControlLabel
              className='mbe-1'
              key={x.ID}
              label={x.Nombre}
              control={
                <Checkbox
                  color={'primary'}
                  checked={calendars.selectedCalendars.indexOf(x.Nombre as CalendarFiltersType) > -1}
                  onChange={() => handleCalendarsUpdate(x.Nombre)}
                />
              }
            />
          )
        })
      : DataServicios.result?.map(x => {
          return (
            <FormControlLabel
              className='mbe-1'
              key={x.Id}
              label={x.Nombre}
              control={
                <Checkbox
                  color={'primary'}
                  checked={calendars.selectedCalendars.indexOf(x.Nombre as CalendarFiltersType) > -1}
                  onChange={() => HandlerClickEvent(x.Nombre, x.Id)}
                />
              }
            />
          )
        })

          /**
   * Abre el drawer de reservaciones para crear una nueva reserva.
    * @returns `void`.
   */
  const handleSidebarToggleSidebar = () => {
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
    setCurrentStep(4)
  }

    /**
   * Abre el drawer de días feriados usado por el módulo de calendario de reservaciones.
    * @returns `void`.
   */
  {/*const handleSidebarToggleSidebarHoliday = () => {
    handleSelectEvent(null)
    handleLeftSidebarHoliday()
  }*/}

  /**
   * Renderiza el selector de operadores cuando el modo de negocio actual lo permite.
    * @returns Elemento JSX con selector de operadores.
   */
  const handlerOperarios = () => {
    return (
      <div>
        <Typography variant='h5'>{t?.CalendarioSideBar?.filtroOperadores}</Typography>
        <CustomTextField
          fullWidth
          select
          value={selectedOperadorFilter}
          onChange={x => {
            const operadorId = Number(x.target.value)

            setSelectedOperadorFilter(operadorId)
            handlerFilterOperador(operadorId)
          }}
        >
          <MenuItem value={0}>{t?.CalendarioSideBar?.todosOperadores}</MenuItem>
          {Operador?.operadoresFiltro?.map(x => (
            <MenuItem key={x.OperadorId} value={x.OperadorId}>
              {x.Operador}
            </MenuItem>
          ))}
        </CustomTextField>
      </div>
    )
  }

  if (renderFilters) {
    return (
      <Drawer
        open={leftSidebarOpen}
        onClose={handleLeftSidebarToggle}
        variant={mdAbove ? 'permanent' : 'temporary'}
        ModalProps={{
          disablePortal: true,
          disableAutoFocus: true,
          disableScrollLock: true,
          keepMounted: true
        }}
        className={classnames('block step-3', { static: mdAbove, absolute: !mdAbove })}
        PaperProps={{
          className: classnames('items-start is-[220px] shadow-none rounded-s-[6px] bg-background', {
            static: mdAbove,
            absolute: !mdAbove
          })
        }}
        sx={{
          zIndex: 3,
          '& .MuiDrawer-paper': {
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
            zIndex: mdAbove ? 2 : 'drawer'
          },
          '& .MuiBackdrop-root': {
            borderRadius: 1,
            position: 'absolute'
          }
        }}
      >
        <div className='is-full p-3 pb-2'>
          <div className='flex flex-col gap-2'>
            <Button
              fullWidth
              variant='contained'
              size='small'
              onClick={handleSidebarToggleSidebar}
              startIcon={<i className='tabler-plus text-sm' />}
              className='step-4 justify-center text-sm px-3 py-1.5'
            >
              {TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.botonAgregarEvento}
            </Button>
            {/*<Button
              fullWidth
              variant='tonal'
              size='small'
              onClick={handleSidebarToggleSidebarHoliday}
              startIcon={<i className='tabler-calendar-event text-sm' />}
              className='justify-center text-sm px-3 py-1.5'
            >
              {TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.addHoliday}
            </Button>*/}
          </div>
        </div>

        <Divider className='is-full' />
        {/*  <AppReactDatepicker
          inline
          onChange={date => calendarApi.gotoDate(date)}
          boxProps={{
            className: 'flex justify-center is-full',
            sx: { '& .react-datepicker': { boxShadow: 'none !important', border: 'none !important' } }
          }}
        />*/}
        <Divider className='is-full' />

        <div className='flex flex-col p-4 pt-3 is-full'>
          <Typography variant='h5' className='mbe-3 font-medium'>
            {TipoNegocio == 0 ? t?.CalendarioSideBar?.filtroZonas : t?.CalendarioSideBar?.filtroServicios}
          </Typography>
          <FormControlLabel
            className='mbe-1'
            label={TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.verTodos}
            control={
              <Checkbox
                color='secondary'
                checked={
                  calendars.selectedCalendars.length ===
                  (TipoNegocio == 0 ? enabledRestaurantZones.length : DataServicios.result?.length)
                }
                onChange={e => {
                  handleAllCalendars(e.target.checked)

                  if (e.target.checked) {
                    const operadoresData = (OperadoresData.data as Operadores) ?? {}

                    SetOperador({
                      ...operadoresData,
                      operadoresFiltro: operadoresData.operadores ?? []
                    })
                  }
                }}
              />
            }
          />
          {renderFilters}
        </div>

        <Divider className='is-full' />

        <div className='flex flex-col p-6 is-full'>
          {TipoNegocio == 2 ? handlerOperarios() : null}
        </div>
      </Drawer>
    )
  } else {
    return null
  }
}

export default SidebarLeft
