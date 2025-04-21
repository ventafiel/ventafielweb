'use client'
import React, { useMemo } from 'react'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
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
import type { FilterFn, Table } from '@tanstack/react-table'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

// Define the data type for RecargasGiftcard
export type RecargasGiftcardData = {
  confirmacion: string
  fecha: string
  tarjeta: string
  monto: number
  cedula: string
  propietario: string
  terminal: string
  operario: string
  estatus: string
}

// Fuzzy filter function for table search
export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })
  
  return itemRank.passed
}

const columnHelper = createColumnHelper<RecargasGiftcardData>()

interface RecargasGiftcardTableProps {
  data: RecargasGiftcardData[]
  globalFilter: string
  setGlobalFilter: (value: string) => void
  params: {
    rows: number
    page: number
    total: string
  }
  setParams: (updater: (prevData: any) => any) => void
}

const RecargasGiftcardTable: React.FC<RecargasGiftcardTableProps> = ({
  data,
  globalFilter,
  setGlobalFilter,
  params,
  setParams
}) => {
  const columns = useMemo(() => [
    columnHelper.accessor('confirmacion', {
      header: 'CONFIRMACIÓN',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.confirmacion}
        </Typography>
      )
    }),
    columnHelper.accessor('fecha', {
      header: 'FECHA',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.fecha}
        </Typography>
      )
    }),
    columnHelper.accessor('tarjeta', {
      header: 'TARJETA',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.tarjeta}
        </Typography>
      )
    }),
    columnHelper.accessor('monto', {
      header: 'MONTO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          ${row.original.monto.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Typography>
      )
    }),
    columnHelper.accessor('cedula', {
      header: 'CÉDULA',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.cedula}
        </Typography>
      )
    }),
    columnHelper.accessor('propietario', {
      header: 'PROPIETARIO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.propietario}
        </Typography>
      )
    }),
    columnHelper.accessor('terminal', {
      header: 'TERMINAL',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.terminal}
        </Typography>
      )
    }),
    columnHelper.accessor('operario', {
      header: 'OPERARIO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.operario}
        </Typography>
      )
    }),
    columnHelper.accessor('estatus', {
      header: 'ESTATUS',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.estatus}
        </Typography>
      )
    }),
  ], [])

  const table = useReactTable({
    data,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: params.rows
      }
    },
    globalFilterFn: fuzzyFilter,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  return (
    <>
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
          {table.getFilteredRowModel().rows.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  No hay datos disponibles
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {table
                .getRowModel()
                .rows.slice(0, table.getState().pagination.pageSize)
                .map(row => (
                  <tr key={row.id}>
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
        component={() => (
          <TablePaginationComponentv2
            table={table as unknown as Table<unknown>}
            total={Number(params.total)}
            onChange={(e) => setParams(prev => ({ ...prev, page: e }))}
            selectedPage={params.page}
          />
        )}
        count={Number(params.total)}
        rowsPerPage={table.getState().pagination.pageSize}
        page={table.getState().pagination.pageIndex}
        onPageChange={(_, page) => {
          table.setPageIndex(page)
          setParams(prev => ({ ...prev, page: page + 1 }))
        }}
        onRowsPerPageChange={e => {
          table.setPageSize(Number(e.target.value))
          setParams(prev => ({ ...prev, rows: Number(e.target.value) }))
        }}
      />
    </>
  )
}

export default RecargasGiftcardTable