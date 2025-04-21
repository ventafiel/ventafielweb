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

// Definición del tipo de dato para los boletos, basado en IBoleto
export type BoletoData = {
  tarjetaid: string
  boleto: string
  fecha_creacion: string
  status: string
  ncf: string
}

// Función de filtro difuso para búsqueda en la tabla
export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  
  addMeta({ itemRank })

  return itemRank.passed
}

const columnHelper = createColumnHelper<BoletoData>()

interface BoletoTableProps {
  data: BoletoData[]
  globalFilter: string
  setGlobalFilter: (value: string) => void
  params: {
    rows: number
    page: number
    total: string
  }
  setParams: (updater: (prevData: any) => any) => void
}

const BoletoTable: React.FC<BoletoTableProps> = ({
  data,
  globalFilter,
  setGlobalFilter,
  params,
  setParams
}) => {
  const columns = useMemo(() => [
    columnHelper.accessor('tarjetaid', {
      header: 'TARJETA ID',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.tarjetaid}
        </Typography>
      )
    }),
    columnHelper.accessor('boleto', {
      header: 'BOLETO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.boleto}
        </Typography>
      )
    }),
    columnHelper.accessor('fecha_creacion', {
      header: 'FECHA CREACIÓN',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.fecha_creacion}
        </Typography>
      )
    }),
    columnHelper.accessor('status', {
      header: 'ESTADO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.status}
        </Typography>
      )
    }),
    columnHelper.accessor('ncf', {
      header: 'NCF',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.ncf}
        </Typography>
      )
    })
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

export default BoletoTable