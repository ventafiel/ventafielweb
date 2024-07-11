'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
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
import type { ReservacionesType } from '@/types/apps/Reservaciones/reservacionesTypes'

// Component Imports
import AddUserDrawer from './AddUserDrawer'
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import Buttonexport from '@/components/utils/Buttonexport'
import { CardContent } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ReservacionesTypeWithAction = ReservacionesType & {
  action?: string
}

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

const UserListTable = ({ tableData }: { tableData: any }) => {
  const params = useParams()

  // States
  const [addUserOpen, setAddUserOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')

  // Hooks

  const columns = useMemo<ColumnDef<ReservacionesTypeWithAction, any>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            {...{
              checked: table.getIsAllRowsSelected(),
              indeterminate: table.getIsSomeRowsSelected(),
              onChange: table.getToggleAllRowsSelectedHandler()
            }}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler()
            }}
          />
        )
      },
      columnHelper.accessor('id', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.id,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.id}
          </Typography>
        )
      }),
      columnHelper.accessor('fecha', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.fecha,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.fecha}
          </Typography>
        )
      }),
      columnHelper.accessor('tarjeta', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.tarjeta,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.tarjeta}
          </Typography>
        )
      }),
      columnHelper.accessor('puntos', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.puntos,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.puntos}
          </Typography>
        )
      }),
      columnHelper.accessor('avatar', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.avatar,
        cell: ({ row }) => <img src={row.original.avatar} alt='Avatar' className='avatar-image' />
      }),
      columnHelper.accessor('valor', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.valor,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.valor}
          </Typography>
        )
      }),
      columnHelper.accessor('boletos', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.boletos,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.boletos}
          </Typography>
        )
      }),
      columnHelper.accessor('identificacion', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.identificacion,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.identificacion}
          </Typography>
        )
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.nombre,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.nombre}
          </Typography>
        )
      }),
      columnHelper.accessor('detalle', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.detalle,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.detalle}
          </Typography>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: TraduccionPages(params)?.Reseervaciones.ListadoTabla.cantidad,
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.cantidad}
          </Typography>
        )
      })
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
            variant='h1' // Cambia el tamaño de la letra a un tamaño grande (h4)
            fontWeight='bold' // Aplica negritas al texto
            className='font-medium'
            color='text.primary'
          >
            {TraduccionPages(params)?.Reseervaciones.ListadoTabla.titulo}
          </Typography>
        </CardContent>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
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
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar'
              className='is-full sm:is-auto'
            />

            <Buttonexport data={data} />
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={() => setAddUserOpen(!addUserOpen)}
              className='is-full sm:is-auto'
            >
              {TraduccionPages(params)?.Reseervaciones.ListadoTabla.boton}
            </Button>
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
            {table.getFilteredRowModel().rows.length === 0 ? (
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
      <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} />
    </>
  )
}

export default UserListTable
