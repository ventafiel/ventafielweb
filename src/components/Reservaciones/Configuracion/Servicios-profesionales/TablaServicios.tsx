'use client'

// React Imports
import { useEffect, useState, useMemo, useCallback } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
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
import type { ServiciosTypes } from '@/types/apps/Reservaciones/serviciosTypes'

// Component Imports
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import ButtonCrear from '@/components/Reservaciones/Configuracion/ButtonCrear'
import EditDeleteDropdown from '@/components/Reservaciones/Configuracion/EditDeleteDropdown'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { CardContent, CircularProgress } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { GetServices, GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { normalizeReservacionesSucursalOptions } from '../Localidades/sucursalContext'
import { useAtom } from 'jotai'
import { serviciosActualizar } from './atom'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ReservacionesTypeWithAction = ServiciosTypes & {
  action?: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}

const getAvatar = ({ imagenUrl, nombre, productImages }: { imagenUrl?: string, nombre?: string, productImages?: string[] }) => {
  const safeName = nombre || 'Servicio'

  if (imagenUrl) {
    return (
      <img
        src={imagenUrl}
        alt={safeName}
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '8px',
          objectFit: 'cover',
          border: '2px solid #e0e0e0'
        }}
        onError={(e) => {
          const target = e.target as HTMLImageElement

          target.style.display = 'none'

          if (target.nextElementSibling) {
            (target.nextElementSibling as HTMLElement).style.display = 'flex'
          }
        }}
      />
    )
  }

  if (productImages && productImages.length > 0 && productImages[0]) {
    return (
      <img
        src={productImages[0]}
        alt={safeName}
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '8px',
          objectFit: 'cover',
          border: '2px solid #e0e0e0'
        }}
        onError={(e) => {
          const target = e.target as HTMLImageElement

          target.style.display = 'none'

          if (target.nextElementSibling) {
            (target.nextElementSibling as HTMLElement).style.display = 'flex'
          }
        }}
      />
    )
  }

  const initials = safeName
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div
      style={{
        width: '40px',
        height: '40px',
        borderRadius: '8px',
        backgroundColor: '#fbfbfcff',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '0px'
      }}
    >
      {initials}
    </div>
  )
}

const columnHelper = createColumnHelper<ReservacionesTypeWithAction>()

type TablaServiciosProps = {
  tableData: any
  isLoading?: boolean
}

const UserListTable = ({ tableData, isLoading = false }: TablaServiciosProps) => {
  const params = useParams()

  // Leer empresaId UNA sola vez con useMemo para evitar que
  //    JSON.parse(localStorage...) genere una nueva referencia en cada render,
  //    lo que provocaba que los efectos se re-ejecutaran infinitamente.
  const empresaId = useMemo(
    () => JSON.parse(localStorage.getItem('Values')!).empresaId,
    []
  )

  //  Leer InfoUser completo una sola vez también
  const InfoUser = useMemo(
    () => JSON.parse(localStorage.getItem('Values')!),
    []
  )

  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')
  const [ondelete, setOnDelete] = useState(false)

  //  Agregar setter para poder resetear el átomo a false después de usarlo
  const [refresh, setRefresh] = useAtom(serviciosActualizar)

  const [sucursales, setSucursales] = useState<any[]>([])
  const [selectedSucursal, setSelectedSucursal] = useState<number | null>(null)

  // Detectar tipo de negocio activo en localStorage. Usado para mostrar
  // el dropdown de acciones en "Servicios Personales" (tipo 1) sin depender
  // de la envoltura de permisos, tal como requiere el pedido.
  const tipoNegocioLocal = useMemo(() => {
    try {
      return Number(JSON.parse(localStorage.getItem('TipoNegocio') ?? '0'))
    } catch {
      return 0
    }
  }, [])

  //  useCallback estabiliza la referencia de getData.
  //    Sin esto, getData se recreaba en cada render, lo que hacía que el useEffect
  //    que depende de [refresh, getData] se disparara en bucle infinito.
  /**
   * Solicita el listado de servicios al backend y actualiza el estado local.
   * - Usamos `useCallback` para estabilizar la referencia y evitar re-renders
   *   innecesarios que disparen efectos dependientes.
   */
  const getData = useCallback(async () => {
    const res = await GetServices(empresaId)

    setData(res.result)
  }, [empresaId])

  // When selectedSucursal changes, fetch filtered services from backend
  useEffect(() => {
    let mounted = true

    const load = async () => {
      try {
        if (!selectedSucursal || Number(selectedSucursal) <= 0) {
          const res = await GetServices(empresaId)

          if (!mounted) return

          setData(res.result)

          return
        }

        const res = await GetServices({ empresaId, sucursalId: selectedSucursal })

        if (!mounted) return

        setData(res.result)
      } catch {
        if (!mounted) return

        setData([])
      }
    }

    void load()

    return () => {
      mounted = false
    }
  }, [selectedSucursal, empresaId])

  // Load sucursales for filter
  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        const principalFromServices = Array.isArray(tableData)
          ? String(
              tableData.find((item: any) => Number(item?.SucursalId) === Number(empresaId))?.SucursalNombre ?? ''
            ).trim()
          : ''

        const principalNombre =
          principalFromServices ||
          InfoUser.empresaName ||
          InfoUser.empresa ||
          InfoUser.nombreEmpresa ||
          'Sucursal principal'

        const fallback = {
          empresaId: Number(empresaId),
          rnc: InfoUser.rnc,
          nombre: principalNombre
        }

        const resp = await GetSucursales({ empresaId })

        if (!isMounted) return

        const normalized = normalizeReservacionesSucursalOptions(resp, fallback)

        setSucursales(normalized)
      } catch {
        if (!isMounted) return

        setSucursales([])
      }
    }

    void load()

    return () => {
      isMounted = false
    }

    // Dependencias estables gracias a useMemo, este efecto solo
    //    corre una vez al montar el componente.
  }, [empresaId, InfoUser.rnc, InfoUser.empresaName, InfoUser.empresa, InfoUser.nombreEmpresa, tableData])

  useEffect(() => {
    setData(tableData)
  }, [tableData])

  //  Usar finally para garantizar que setOnDelete(false) siempre se llame,
  //    incluso si getData lanza un error. Esto evita que ondelete quede en true.
  useEffect(() => {
    if (!ondelete) return

    void getData().finally(() => setOnDelete(false))
  }, [ondelete, getData])

  //  Tres problemas resueltos aquí:
  //    1. Guardia `if (!refresh) return` — evita correr cuando refresh es false
  //    2. `setRefresh(false)` en finally — resetea el átomo tras la carga para que
  //       no quede en true permanentemente y vuelva a disparar el efecto
  //    3. getData estable con useCallback — evita que el efecto se re-ejecute
  //       por cambio de referencia de la función
  useEffect(() => {
    if (!refresh) return

    void getData().finally(() => setRefresh(false))
  }, [refresh, getData, setRefresh])

  const columns = useMemo<ColumnDef<ReservacionesTypeWithAction, any>[]>(
    () => [
      /**
       * Columna de acciones (editar/eliminar).
       * - Para `tipoNegocioLocal === 1` (Servicios Personales) mostramos
       *   el dropdown directamente (sin envoltura de permisos).
       */
      columnHelper.accessor('editar', {
        header: '',
        cell: ({ row }) => {
          const dropdown = (
            <EditDeleteDropdown
              tipoNegocio={'servicios-profesionales'}
              data={row.original}
              title={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.editarServicio}
              finish={setOnDelete}
            />
          )

          // Para tipoNegocio 1 (Servicios Personales) mostramos el dropdown
          // independientemente de la verificación de permisos. Para otros
          // tipos mantenemos el comportamiento con AccionPermisoWrapper.
          return tipoNegocioLocal === 1 ? (
            dropdown
          ) : (
            <AccionPermisoWrapper accionId={ACTION_IDS.EDITAR_SERVICIO}>
              {dropdown}
            </AccionPermisoWrapper>
          )
        }
      }),
      columnHelper.accessor('Nombre', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.nombre,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ imagenUrl: row.original.imagenUrl, nombre: row.original.Nombre, productImages: row.original.productImages })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                <strong>{row.original.Nombre}</strong>
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Duracion', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.tiempo,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.Duracion}
          </Typography>
        )
      }),
      columnHelper.accessor('Unidad', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.Unidad,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.Unidad}
          </Typography>
        )
      }),
      columnHelper.accessor('Precio', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.precio,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            ${row.original.Precio || 0}
          </Typography>
        )
      }),
      columnHelper.accessor('Descripcion', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.descripcion,
        cell: ({ row }) => (
          <Typography
            className='capitalize'
            color='text.primary'
            title={row.original.Descripcion || ''}
            sx={{
              maxWidth: 360,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: 'block'
            }}
          >
            {row.original.Descripcion}
          </Typography>
        )
      }),
      columnHelper.accessor('Id', {
        id: 'Sucursal',
        header: TraduccionPages(params)?.Reseervaciones?.ConfiguracionLocalidades?.sucursal ?? 'Branch',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary' sx={{ minWidth: 120 }}>
            {(() => {
              const rowData = row.original as any

              if (rowData.SucursalNombre) return rowData.SucursalNombre

              const rawId = Number(rowData.SucursalId ?? rowData.sucursal ?? rowData.sucursalConsumo ?? rowData.empresaId ?? 0)

              if (rawId && sucursales && sucursales.length > 0) {
                const found = sucursales.find(s => Number(s.empresaId) === rawId)

                if (found && found.nombre) return found.nombre
              }

              return rowData.sucursal || rowData.Sucursal || (rowData.SucursalId ? String(rowData.SucursalId) : '-')
            })()}
          </Typography>
        )
      })
    ],
    [params, sucursales, tipoNegocioLocal]
  )

  const filteredData = useMemo(() => {
    if (!selectedSucursal || selectedSucursal <= 0) return data as any

    return (data as any[]).filter(item => {
      const raw = item?.sucursal ?? item?.Sucursal ?? item?.SucursalId ?? item?.sucursalConsumo ?? item?.empresaId
      const id = Number(raw)

      return Number.isFinite(id) && id === Number(selectedSucursal)
    })
  }, [data, selectedSucursal])

  const table = useReactTable({
    data: filteredData as any,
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
    enableRowSelection: true,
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
      <Card>
        <CardContent>
          <Typography
            variant='h4'
            fontWeight='bold'
            className='font-medium'
            color='text.primary'
          >
            {TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.titulo}
          </Typography>
        </CardContent>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <div className='flex items-end gap-3 w-full md:w-auto'>
            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1, visibility: 'hidden' }}>
                Sucursal
              </Typography>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.buscar}
                className='is-full sm:is-auto'
              />
            </div>

            <div className='flex flex-col'>
              <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1 }}>
                {TraduccionPages(params)?.Reseervaciones?.ConfiguracionLocalidades?.sucursal ?? 'Branch'}
              </Typography>
              <CustomTextField
                select
                value={selectedSucursal ?? 0}
                onChange={e => setSelectedSucursal(Number(e.target.value) === 0 ? null : Number(e.target.value))}
                className='is-[220px]'
              >
                <MenuItem value={0}>{TraduccionPages(params)?.Reseervaciones.ConfiguracionOperadores.todos ?? 'All'}</MenuItem>
                {sucursales.map(s => (
                  <MenuItem key={s.empresaId} value={s.empresaId}>{s.nombre}</MenuItem>
                ))}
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

            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_SERVICIOS}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>

            <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_SERVICIO}>
              <ButtonCrear
                buttonTitle={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.botonCrear}
                tipoNegocio={'servicios-profesionales'}
              />
            </AccionPermisoWrapper>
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
                        <>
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
                        </>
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
                      <span>Cargando datos...</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    No data available
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {table
                  .getRowModel()
                  .rows.slice(0, table.getState().pagination.pageSize)
                  .map(row => {
                    return (
                      <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                        ))}
                      </tr>
                    )
                  })}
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
    </>
  )
}

export default UserListTable
