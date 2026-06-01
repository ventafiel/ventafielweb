'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'
import { useParams } from 'next/navigation'

// Next Imports
// import Link from 'next/link'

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
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'

// Component Imports
//import AddUserDrawer from './AddUserDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'
import ButtonCrear from '@/components/Reservaciones/Configuracion/ButtonCrear'
import EditDeleteDropdown from '@/components/Reservaciones/Configuracion/EditDeleteDropdown'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { TraduccionPages } from '@/utils/TraduccionPages'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { CardContent, CircularProgress, Switch } from '@mui/material'
import { Update_Enable_Precio, Update_isEnable } from '@/libs/ReservacionesApi/LocalidadesRequest'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ReservacionesTypeWithAction = ZonaType & {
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
  // States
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

// Vars

// Column Definitions
const columnHelper = createColumnHelper<ReservacionesTypeWithAction>()

/**
 * Props de la tabla de zonas.
 */
import type { SucursalOption } from '../Localidades/sucursalContext'

type TablaZonaProps = {
  tableData: any
  onRefresh?: () => Promise<void> | void
  isLoading?: boolean
  sucursales: SucursalOption[]
  selectedEmpresaId: number
  setSelectedEmpresaId: (id: number) => void
}

/**
 * Tabla de Zonas para configuracion de disponibilidad y precio.
 */
const TablaRestaurante = ({ tableData, onRefresh, isLoading = false, sucursales, selectedEmpresaId, setSelectedEmpresaId }: TablaZonaProps) => {
  const params = useParams()
  const t = TraduccionPages(params)?.Reseervaciones

  // Some locales have slightly different shapes; use a flexible reference when
  // accessing keys that may not exist on every union member.
  const tAny = t as any

  const InfoUser = JSON.parse(localStorage.getItem('Values')!)
  const empresaPrincipalId = Number(InfoUser.empresaId)

  const sucursalIdParaPayload =
    Number.isFinite(Number(selectedEmpresaId)) &&
    Number(selectedEmpresaId) > 0 &&
    Number(selectedEmpresaId) !== Number(empresaPrincipalId)
      ? Number(selectedEmpresaId)
      : undefined

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')

  /**
   * Llaves de switches en curso (por fila y tipo) para prevenir dobles envios.
   */
  const [pendingToggleKeys, setPendingToggleKeys] = useState<Set<string>>(new Set())

  /**
   * Aplica un cambio optimista en una propiedad booleana de la zona dentro de la tabla.
   *
   * @param zonaId Id de la zona a actualizar en UI.
   * @param field Campo booleano que se desea actualizar.
   * @param value Nuevo valor del campo.
   * @returns void
   */
  const patchZonaField = (zonaId: number, field: 'isEnable' | 'Enable_Precio', value: boolean) => {
    setData((prev: any[]) => prev.map(item => item.ID === zonaId ? { ...item, [field]: value } : item))
  }

  /**
   * Construye el payload de actualizacion segun el contrato requerido por Swagger.
   * Se envia el objeto completo para evitar rechazos del backend por campos faltantes.
   *
   * @param value Fila de zona origen.
   * @param overrides Valores opcionales para forzar el estado final de los toggles.
   * @returns Payload compatible con `Update_isEnable`.
   */
  const parameters = (value: ZonaType, overrides?: { isEnable?: boolean; enable_Precio?: boolean }) => {
    return {
      id: value.ID,
      empresaId: empresaPrincipalId,
      ...(sucursalIdParaPayload ? { SucursalId: sucursalIdParaPayload } : {}),
      nombre: value.Nombre,
      price: value.Precio,
      isEnable: overrides?.isEnable ?? Boolean(value.isEnable),
      enable_Precio: overrides?.enable_Precio ?? Boolean(value.Enable_Precio),
      imG_url: value.IMG_url || '',
      usuarioid: InfoUser.usuarioid,
    }
  }

  /**
   * Alterna el estado de disponibilidad de una zona.
   *
   * Flujo:
   * 1) Actualiza UI de forma optimista.
   * 2) Persiste en backend con `Update_isEnable`.
   * 3) Revierte el cambio si la solicitud falla.
   *
   * @param row Fila de la zona sobre la que se ejecuta el toggle.
   * @returns Promise<void>
   */
  const HandlerIsEanble = async (row: any) => {
    const zonaId = Number(row.ID)
    const key = `${zonaId}-isEnable`

    if (pendingToggleKeys.has(key)) return

    const previousValue = Boolean(row.isEnable)
    const nextValue = !previousValue

    patchZonaField(zonaId, 'isEnable', nextValue)
    setPendingToggleKeys(prev => new Set(prev).add(key))

    try {
      await Update_isEnable(parameters(row as ZonaType, { isEnable: nextValue }))
    } catch {
      patchZonaField(zonaId, 'isEnable', previousValue)
    } finally {
      setPendingToggleKeys(prev => {
        const next = new Set(prev)

        next.delete(key)

        return next
      })
    }
  }

  /**
   * Alterna el flag "aplica precio" de una zona.
   *
   * Usa el endpoint dedicado `Update_Enable_Precio` para asegurar
   * persistencia correcta en backend y evitar desalineacion al recargar.
   *
   * @param row Fila de la zona sobre la que se ejecuta el toggle.
   * @returns Promise<void>
   */
  const HandlerAplica_Price = async (row: any) => {
    const zonaId = Number(row.ID)
    const key = `${zonaId}-price`

    if (pendingToggleKeys.has(key)) return

    const previousValue = Boolean(row.Enable_Precio)
    const nextValue = !previousValue

    patchZonaField(zonaId, 'Enable_Precio', nextValue)
    setPendingToggleKeys(prev => new Set(prev).add(key))

    try {
      await Update_Enable_Precio(parameters(row as ZonaType, { enable_Precio: nextValue }))
    } catch {
      patchZonaField(zonaId, 'Enable_Precio', previousValue)
    } finally {
      setPendingToggleKeys(prev => {
        const next = new Set(prev)

        next.delete(key)

        return next
      })
    }
  }

  useEffect(() => {
    setData(tableData)
  }, [tableData, setData])

  // Hooks

  const columns = useMemo<ColumnDef<ReservacionesTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('editar', {
        header: '',
        cell: ({ row }) => (
          <AccionPermisoWrapper accionId={ACTION_IDS.EDITAR_ZONA}>
            <EditDeleteDropdown
              tipoNegocio={'Localizacion'}
              data={row.original}
              title={t?.ConfiguracionLocalidades?.editarZona ?? 'Editar Zona'}
              finish={() => { void onRefresh?.() }}
            />
          </AccionPermisoWrapper>
        )
      }),
      columnHelper.accessor('ID', {
        header: t?.ConfiguracionMesa?.id ?? 'ID',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.ID}
          </Typography>
        )
      }),
      columnHelper.accessor('Nombre', {
        header: t?.ConfiguracionLocalidades?.localizacion ?? tAny?.ConfiguracionMesa?.zona ?? 'Zona',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.Nombre}
          </Typography>
        )
      }),
      columnHelper.accessor('isEnable', {
        header: t?.ConfiguracionMesa?.disponible ?? 'Disponible',
        cell: ({ row }) => (
          <Switch
            color='primary'
            onChange={() => HandlerIsEanble(row.original)}
            checked={row.original.isEnable}
            disabled={pendingToggleKeys.has(`${Number(row.original.ID)}-isEnable`)}
            className='step-19'
          />
        )
      }),
      columnHelper.accessor('Enable_Precio', {
        header: t?.ConfiguracionMesa?.aplicaPrecio ?? 'Aplica Precio',
        cell: ({ row }) => (
          <Switch
            color='primary'
            onChange={() => HandlerAplica_Price(row.original)}
            checked={row.original.Enable_Precio}
            disabled={pendingToggleKeys.has(`${Number(row.original.ID)}-price`)}
          />
        )
      }),
      columnHelper.accessor('Precio', {
        header: TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            ${row.original.Precio}
          </Typography>
        )
      }),
      columnHelper.accessor(
        row => row.SucursalNombre || (t?.ConfiguracionLocalidades?.sinSucursal ?? 'Sin sucursal'),
        {
          id: 'sucursalNombre',
          header: t?.ConfiguracionLocalidades?.sucursal ?? 'Sucursal',
          cell: info => (
            <Typography className='capitalize' color='text.primary'>
              {info.getValue()}
            </Typography>
          )
        }
      )
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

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
      <Card>
        <CardContent>
          <Typography
            variant='h4' // Cambia el tamaño de la letra a un tamaño grande (h4)
            fontWeight='bold' // Aplica negritas al texto
            className='font-medium'
            color='text.primary'
          >
            {t?.ConfiguracionLocalidades?.titulo ?? 'Lista de Zonas'}
          </Typography>
        </CardContent>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <div className='flex flex-row gap-4 items-end w-full sm:w-auto'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.buscar}
            className='is-[250px]'
          />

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
              {sucursales.map(sucursal => (
                <MenuItem key={sucursal.empresaId} value={sucursal.empresaId}>
                  {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
                </MenuItem>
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

            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ZONAS}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
            <div className='step-17'>
              <AccionPermisoWrapper accionId={ACTION_IDS.CREAR_ZONA}>
                <ButtonCrear
                  buttonTitle={t?.ConfiguracionLocalidades?.crearZona ?? 'Crear Zona'}
                  tipoNegocio={'Localidades'}
                  onRefresh={() => { void onRefresh?.() }}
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
                      <span>{t?.ConfiguracionLocalidades?.cargandoDatos ?? 'Cargando datos...'}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    {t?.ConfiguracionLocalidades?.noHayZonas ?? 'No hay zonas creadas en esta sucursal'}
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
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default TablaRestaurante
