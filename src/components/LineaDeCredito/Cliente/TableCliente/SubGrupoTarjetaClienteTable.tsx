'use client'

import React, { useMemo, useState, useEffect } from 'react'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import Card from '@mui/material/Card'
import Checkbox from '@mui/material/Checkbox'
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


export type SubGrupoData = {
  clienteid: number
  grupoid: number
  subgrupoid: number
  nombre: string
}

// Fuzzy filter for global search
export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(String(row.getValue(columnId)), String(value))

  addMeta({ itemRank })

  return itemRank.passed
}

// Column Helper
const columnHelper = createColumnHelper<SubGrupoData>()

interface SubGrupoTarjetaClienteTableProps {
  data: SubGrupoData[]
}

const SubGrupoTarjetaClienteTable: React.FC<SubGrupoTarjetaClienteTableProps> = ({ data }) => {
  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')

  const [params, setParams] = useState({
    rows: 10,
    page: 0,
    total: '0'
  })

  useEffect(() => {
    setParams(prev => ({
      ...prev,
      total: data.length.toString()
    }))
  }, [data])

  const columns = useMemo(() => [
    {
      id: 'select',
      header: ({ table }: { table: any }) => (
        <Checkbox
          checked={table.getIsAllRowsSelected()}
          indeterminate={table.getIsSomeRowsSelected()}
          onChange={table.getToggleAllRowsSelectedHandler()}
        />
      ),
      cell: ({ row }: { row: any }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
        />
      ),
      enableSorting: false
    },
    columnHelper.accessor('clienteid', {
      header: 'CLIENTE ID',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.clienteid}
        </Typography>
      )
    }),
    columnHelper.accessor('grupoid', {
      header: 'GRUPO ID',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.grupoid}
        </Typography>
      )
    }),
    columnHelper.accessor('subgrupoid', {
      header: 'SUBGRUPO ID',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.subgrupoid}
        </Typography>
      )
    }),
    columnHelper.accessor('nombre', {
      header: 'NOMBRE DEL SUB-GRUPO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.nombre}
        </Typography>
      )
    })
  ], [])

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: params.rows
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
    <Card>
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
        component={() => (
          <TablePaginationComponentv2
            table={table as unknown as Table<unknown>}
            total={Number(params.total)}
            onChange={(newPage) => setParams(prev => ({ ...prev, page: newPage }))}
            selectedPage={params.page}
          />
        )}
        count={data.length}
        rowsPerPage={table.getState().pagination.pageSize}
        page={table.getState().pagination.pageIndex}
        onPageChange={(_, page) => {
          table.setPageIndex(page)
          setParams(prev => ({ ...prev, page }))
        }}
        onRowsPerPageChange={e => {
          const newSize = Number(e.target.value)
          
          table.setPageSize(newSize)
          setParams(prev => ({ ...prev, rows: newSize }))
        }}
      />
    </Card>
  )
}

export default SubGrupoTarjetaClienteTable
