'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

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
import type { ServiciosTypes } from '@/types/apps/Reservaciones/serviciosTypes'

// Component Imports
//import AddUserDrawer from './AddUserDrawer'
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
import { GetServices } from '@/libs/ReservacionesApi/Empresa_Servicio'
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

// Function to get avatar
const getAvatar = ({ imagenUrl, nombre, productImages }: { imagenUrl?: string, nombre?: string, productImages?: string[] }) => {
  // Ensure nombre has a default value
  const safeName = nombre || 'Servicio';

  // Try to get image from imagenUrl first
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
          // If image fails to load, show initials
          const target = e.target as HTMLImageElement;

          target.style.display = 'none';

          if (target.nextElementSibling) {
            (target.nextElementSibling as HTMLElement).style.display = 'flex';
          }
        }}
      />
    );
  }

  // Try to get image from productImages array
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
          const target = e.target as HTMLImageElement;

          target.style.display = 'none';

          if (target.nextElementSibling) {
            (target.nextElementSibling as HTMLElement).style.display = 'flex';
          }
        }}
      />
    );
  }

  // Fallback to initials
  const initials = safeName
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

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
  );
};

// Column Definitions
const columnHelper = createColumnHelper<ReservacionesTypeWithAction>()

/**
 * Props de la tabla de servicios profesionales.
 */
type TablaServiciosProps = {
  tableData: any
  isLoading?: boolean
}

/**
 * Tabla de servicios con acciones de editar/eliminar y filtro de busqueda.
 */
const UserListTable = ({ tableData, isLoading = false }: TablaServiciosProps) => {
  const params = useParams()

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')
  const [ondelete, setOnDelete] = useState(false)

  const [refresh,] = useAtom(serviciosActualizar)

  const InfoUser = JSON.parse(localStorage.getItem('Values')!)

  /**
   * Refresca servicios desde API para mantener sincronia tras cambios.
   */
  const getData = async () => {
    const res = await GetServices(InfoUser.empresaId);

    setData(res.result)

  }

  useEffect(() => {
    setData(tableData)
  }, [tableData, setData])

  useEffect(() => {
    if (ondelete) {
      getData()
      setOnDelete(false)
    }
  }, [ondelete])

  useEffect(() => {
    if (refresh) {
      getData();
    }
  }, [refresh])


  const columns = useMemo<ColumnDef<ReservacionesTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('editar', {
        header: '',
        cell: ({ row }) => (

          <AccionPermisoWrapper accionId={ACTION_IDS.EDITAR_SERVICIO}>
            <EditDeleteDropdown
              tipoNegocio={'servicios-profesionales'}
              data={row.original}
              title='Editar Servicio'
              finish={setOnDelete}
            />

          </AccionPermisoWrapper>
        )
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
          <Typography className='capitalize' color='text.primary'>
            {row.original.Descripcion}
          </Typography>
        )
      })
    ],
    [params]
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
            {TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.titulo}
          </Typography>
        </CardContent>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder={TraduccionPages(params)?.Reseervaciones.ConfiguracionServicios.buscar}
            className='is-full sm:is-auto'
          />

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
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default UserListTable
