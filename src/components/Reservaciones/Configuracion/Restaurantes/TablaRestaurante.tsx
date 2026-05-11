'use client'

// React Imports
import { useEffect, useState, useMemo, useCallback } from 'react'
import { useParams } from 'next/navigation'

// Next Imports
// import Link from 'next/link'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import MenuItem from '@mui/material/MenuItem'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// Type Imports
import type { RestauranteType } from '@/types/apps/Reservaciones/restauranteTypes'
import type { SucursalOption } from '../Localidades/sucursalContext'

// Component Imports
//import AddUserDrawer from './AddUserDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import ButtonCrear from '@/components/Reservaciones/Configuracion/ButtonCrear'
import EditDeleteDropdown from '@/components/Reservaciones/Configuracion/EditDeleteDropdown'
import DialogCrearRestaurante from '@/components/Reservaciones/Configuracion/Restaurantes/DialogCrearRestaurante'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { TraduccionPages } from '@/utils/TraduccionPages'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { CardContent, CircularProgress, Switch } from '@mui/material'
import { UpdateReservacionDisponible } from '@/libs/ReservacionesApi/ReservacionesRequest'
import { readReservacionesSucursalContext, resolveReservacionesEmpresaId } from '../Localidades/sucursalContext'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ReservacionesTypeWithAction = RestauranteType & {
  action?: string
}

/**
 * Filtro difuso global para busqueda en tabla con tanstack.
 */
const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
  return itemRank.passed
}

// Vars

// Column Definitions
const columnHelper = createColumnHelper<ReservacionesTypeWithAction>()

/**
 * Props de la tabla de mesas de restaurante.
 *
 * @property tableData Datos de mesas obtenidos desde backend.
 * @property onRefresh Callback opcional para recargar la lista luego de una mutacion.
 * @property isLoading Indica si la tabla esta cargando datos.
 */

type ZonaOption = {
  ID?: number
  id?: number
  Nombre?: string
  nombre?: string
}

type TablaRestauranteProps = {
  tableData: any[]
  onRefresh?: () => Promise<void> | void
  isLoading?: boolean
  sucursales: SucursalOption[]
  selectedEmpresaId: number
  setSelectedEmpresaId: (id: number) => void
  zonasDisponibles?: ZonaOption[]
  selectedZonaId?: number
  setSelectedZonaId?: (id: number) => void
}

/**
 * Tabla de configuracion de mesas con acciones de estado, edicion y creacion.
 *
 * Este modulo usa el endpoint de restaurante `UpdateReservacionDisponible`
 * para persistir el campo `enable` real de cada mesa.
 *
 * @param tableData Dataset de mesas.
 * @param onRefresh Callback para volver a consultar los datos.
 * @param isLoading Estado de carga del contenedor.
 * @returns Componente de tabla.
 */
const TablaRestaurante = ({
  tableData,
  onRefresh,
  isLoading = false,
  sucursales,
  selectedEmpresaId,
  setSelectedEmpresaId,
  zonasDisponibles = [],
  selectedZonaId = 0,
  setSelectedZonaId = () => {}
}: TablaRestauranteProps) => {
  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones

  const InfoUser = JSON.parse(localStorage.getItem('Values')!)
  const activeSucursalContext = readReservacionesSucursalContext()
  const activeEmpresaId = resolveReservacionesEmpresaId(activeSucursalContext?.empresaId, Number(InfoUser.empresaId))
  const [search, setSearch] = useState<string>('')

    // States
  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<ReservacionesTypeWithAction[]>(tableData ?? [])
  const [globalFilter, setGlobalFilter] = useState('')

    /**
   * Controla las filas con actualizacion de estado en curso para evitar doble click.
   */
  const [pendingStatusIds, setPendingStatusIds] = useState<Set<number>>(new Set())
  const [initialData, setInitialData] = useState<ReservacionesTypeWithAction[]>(tableData ?? [])

  /**
 * Controla la apertura del formulario de edición de mesa.
 *
 * El estado vive en la tabla para evitar que el formulario dependa
 * del ciclo de vida del dropdown de acciones.
 */
  const [openEditMesa, setOpenEditMesa] = useState(false)

  /**
 * Almacena la mesa seleccionada para editar.
 *
 * Esta data se pasa directamente al formulario de edición cuando el usuario
 * selecciona la opción "Modificar" desde el dropdown.
 */
  const [mesaEditar, setMesaEditar] = useState<any>(null)

    /**
   * Aplica el cambio optimista de disponibilidad en la data renderizada
   * y en la data base usada por el filtro.
   *
   * @param mesaId Id de la mesa a modificar.
   * @param nextEnable Nuevo valor de disponibilidad.
   * @returns void
   */
  const patchMesaEnable = (mesaId: number, nextEnable: boolean) => {
    setData((prev: any[]) => prev.map(item => (item.id === mesaId ? { ...item, enable: nextEnable } : item)))

    setInitialData((prev: ReservacionesTypeWithAction[]) =>
      prev.map(item => (item.id === mesaId ? { ...item, enable: nextEnable } : item))
    )
  }

    /**
   * Cambia la disponibilidad de una mesa con estrategia optimista.
   *
   * Flujo:
   * 1) actualiza la UI inmediatamente,
   * 2) persiste en backend con `UpdateReservacionDisponible`,
   * 3) revierte el estado si la API falla.
   *
   * @param row Fila seleccionada de la tabla.
   * @returns Promise<void>
   */
  const UpdateStatus = async (row: any) => {
    if (pendingStatusIds.has(row.id)) return

    const previousEnable = Boolean(row.enable)
    const nextEnable = !previousEnable

    patchMesaEnable(row.id, nextEnable)
    setPendingStatusIds(prev => new Set(prev).add(row.id))

    const params = {
      Id: row.id,
      empresaid: activeEmpresaId,
      SucursalId: selectedEmpresaId,
      Nombre: row.nombre,
      Cantidad: row.cantidad,
      Price: row.precio,
      Descripcion: row.descripcion,
      enable: nextEnable,
      CantidadPersona: row.cantidad_Persona,
      imgUrl: row.imgUrl ?? row.IMG_url ?? null,
      Localidad: row.localizacion ?? row.localizacionName ?? '',
      usuarioid: InfoUser.usuarioid
    }

    try {
      await UpdateReservacionDisponible(params)
      await onRefresh?.()
    } catch {
      patchMesaEnable(row.id, previousEnable)
    } finally {
      setPendingStatusIds(prev => {
        const next = new Set(prev)

        next.delete(row.id)

        return next
      })
    }
  }

  useEffect(() => {
    setData(tableData ?? [])
    setInitialData(tableData ?? [])
  }, [tableData])

    // Hooks
  const columns = useMemo<ColumnDef<ReservacionesTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('editar', {
        header: t?.ConfiguracionMesa?.acciones ?? 'Acciones',
        cell: ({ row }) => (
          <AccionPermisoWrapper accionId={ACTION_IDS.MODIFICAR_MESA}>
            <EditDeleteDropdown
              tipoNegocio='restaurante'
              data={row.original}
              title={t?.ConfiguracionMesa?.editarMesa ?? 'Editar Mesa'}
              finish={() => {
                void onRefresh?.()
              }}

              /**
               * Delega la edición de la mesa al componente padre.
               *
               * Esto permite abrir el formulario desde `TablaRestaurante` usando un estado estable,
               * evitando que el modal se desmonte al cerrar el dropdown.
               */
              onEdit={mesa => {
                setMesaEditar(mesa)
                setOpenEditMesa(true)
              }}
            />
          </AccionPermisoWrapper>
        )
      }),
      columnHelper.accessor('nombre', {
        header: t?.ConfiguracionMesa?.nombre ?? 'Nombre',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.nombre}
          </Typography>
        )
      }),

            // columnHelper.accessor('descripcion', {
      //   header: TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo,
      //   cell: ({ row }) => (
      //     <Typography
      //       className='capitalize'
      //       color='text.primary'
      //       sx={{
      //         maxWidth: 180,
      //         overflow: 'hidden',
      //         textOverflow: 'ellipsis',
      //         whiteSpace: 'nowrap',
      //         display: 'block'
      //       }}
      //       title={row.original.descripcion}
      //     >
      //       {row.original.descripcion}
      //     </Typography>
      //   )
      // }),
      columnHelper.accessor('cantidad_Persona', {
        header: t?.ConfiguracionMesa?.capacidadPersonas ?? 'Capacidad de Personas',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.cantidad_Persona}
          </Typography>
        )
      }),
      columnHelper.accessor('enable', {
        header: t?.ConfiguracionMesa?.disponible ?? 'Disponible',
        cell: ({ row }) => (
          <Switch
            checked={Boolean(row.original.enable)}
            onChange={() => UpdateStatus(row.original)}
            disabled={pendingStatusIds.has(row.original.id)}
            color='primary'
            className='step-12'
          ></Switch>
        )
      }),/*
      columnHelper.accessor('cantidad', {
        header: t?.ConfiguracionMesa?.cantidadPersonas ?? 'Cantidad de Sillas',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.cantidad}
          </Typography>
        )
      }),*/
      columnHelper.accessor('localizacionName', {
        header: t?.ConfiguracionMesa?.localizacion ?? 'Zona',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.localizacionName}
          </Typography>
        )
      }),
      columnHelper.accessor('precio', {
        header: t?.ConfiguracionMesa?.precio ?? 'Precio',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            ${row.original.precio}
          </Typography>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onRefresh, pendingStatusIds, params]
  )

  const filtrar = useCallback((): ReservacionesTypeWithAction[] => {
    if (search === '') {
      return initialData
    }

    if (!initialData || initialData.length === 0) {
      return []
    }

    return initialData.filter((restaurante: ReservacionesTypeWithAction) =>
      restaurante.nombre?.toLowerCase().includes(search.toLowerCase())
    )
  }, [search, initialData])

  useEffect(() => {
    const filteredData = filtrar()

    setData(filteredData)
  }, [filtrar])

  const table = useReactTable({
    data: data as any,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    },
    enableRowSelection: true, //enable row selection for all rows
    // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  return (
    <>
      <Card className='step-7'>
        <CardContent>
          <Typography variant='h4' fontWeight='bold' className='font-medium' color='text.primary'>
            {t?.ConfiguracionMesa?.titulo ?? 'Lista de Mesas'}
          </Typography>
        </CardContent>

        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <div className='flex flex-row gap-4 items-end w-full sm:w-auto'>
            <div className='flex flex-col'>
              <CustomTextField
                value={search}
                onChange={e => {
                  setSearch(String(e.target.value))
                }}
                placeholder={TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.Funciones.Buscar}
                className='is-[250px]'
              />
            </div>

            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>
                {t?.ConfiguracionLocalidades?.sucursal ?? 'Sucursal'}
              </Typography>
              <CustomTextField
                select
                value={selectedEmpresaId}
                onChange={e => setSelectedEmpresaId(Number(e.target.value))}
                className='is-[250px]'
                sx={{ minWidth: 200 }}
              >
                {!sucursales.some(sucursal => Number(sucursal.empresaId) === Number(selectedEmpresaId)) && (
                  <MenuItem value={selectedEmpresaId}>{`${t?.ConfiguracionLocalidades?.sucursal ?? 'Sucursal'} ${selectedEmpresaId}`}</MenuItem>
                )}

                {sucursales.map(sucursal => (
                  <MenuItem key={sucursal.empresaId} value={sucursal.empresaId}>
                    {sucursal.nombre || `${t?.ConfiguracionLocalidades?.sucursal ?? 'Sucursal'} ${sucursal.empresaId}`}
                  </MenuItem>
                ))}
              </CustomTextField>
            </div>

            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>
                {t?.ConfiguracionLocalidades?.localizacion ?? 'Zona'}
              </Typography>
              <CustomTextField
                select
                value={selectedZonaId}
                onChange={e => setSelectedZonaId(Number(e.target.value))}
                className='is-[250px]'
                sx={{ minWidth: 200 }}
                placeholder={t?.ConfiguracionLocalidades?.seleccionaZona ?? 'Selecciona una zona'}
                disabled={zonasDisponibles.length === 0}
              >
                <MenuItem value={0}>
                  {zonasDisponibles.length === 0
                    ? (t?.ConfiguracionLocalidades?.noHayZonasDisponibles ?? 'No hay zonas disponibles')
                    : (t?.ConfiguracionLocalidades?.todasLasZonas ?? 'Todas las zonas')}
                </MenuItem>

                {zonasDisponibles.map(zona => {
                  const zonaId = Number(zona.ID ?? zona.id)
                  const zonaNombre = zona.Nombre ?? zona.nombre ?? `Zona ${zonaId}`

                  return (
                    <MenuItem key={zonaId} value={zonaId}>
                      {zonaNombre}
                    </MenuItem>
                  )
                })}
              </CustomTextField>
            </div>
          </div>

          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <CustomTextField
              select
              value={table.getState().pagination.pageSize}
              onChange={e => table.setPageSize(Number(e.target.value))}
              className='is-[70px]'
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
            </CustomTextField>

            <div className='step-9'>
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_MESAS}>
                <Buttonexport data={data} />
              </AccionPermisoWrapper>
            </div>

            <div className='step-10'>
              <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_MESA}>
                <ButtonCrear
                  buttonTitle={t?.ConfiguracionMesa?.botonCrear ?? 'Agregar Mesa'}
                  tipoNegocio='restaurante'
                  onRefresh={() => {
                    void onRefresh?.()
                  }}
                />
              </AccionPermisoWrapper>
            </div>
          </div>
        </div>

        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <div
                          className={classnames({
                            'flex items-center': header.column.getIsSorted(),
                            'cursor-pointer select-none': header.column.getCanSort()
                          })}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {{
                            asc: <i className='tabler-chevron-up text-xl' />,
                            desc: <i className='tabler-chevron-down text-xl' />
                          }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            {isLoading ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    <div className='flex items-center justify-center gap-2 py-3'>
                      <CircularProgress size={18} />
                      <span>{t?.ConfiguracionLocalidades?.cargandoDatos ?? 'Cargando datos...'}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    {t?.ConfiguracionMesa?.noHayMesasEnEstaZona ?? 'No hay mesas creadas en esta zona'}
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table
                  .getRowModel()
                  .rows.slice(0, table.getState().pagination.pageSize)
                  .map(row => (
                    <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            )}
          </table>
        </div>

        <TablePagination
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
        />
      </Card>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}

      {/**
      * Formulario de edición de mesa.
      *
      * Se renderiza fuera del dropdown para mantener estable el estado del drawer
      * y evitar cierres inmediatos al seleccionar "Modificar".
      */}
      {mesaEditar && (
        <DialogCrearRestaurante
          open={openEditMesa}
          setOpen={setOpenEditMesa}
          data={mesaEditar}
          title={t?.ConfiguracionMesa?.editarMesa ?? 'Editar Mesa'}
          onRefresh={() => {
            void onRefresh?.()
          }}
        />
      )}
    </>
  )
}

export default TablaRestaurante
