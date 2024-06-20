'use client'
// React Imports
import { useEffect, useState, useMemo } from 'react'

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

import classnames from 'classnames'

import TablePagination from '@mui/material/TablePagination'
import TablePaginationComponent from '@components/TablePaginationComponent'
import { rankItem } from '@tanstack/match-sorter-utils'
import tableStyles from '@core/styles/table.module.css'

import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { productosType } from '@/types/apps/Shopping/Ordenes'

type PremioInstaTypeWithAction = productosType & {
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



export default function OrdenesDetailTable({dataTable}: {dataTable:any}) {

    const [data, setData] = useState(dataTable)

    useEffect(()=> {
        setData(...[dataTable])
    }, [dataTable])
    

    const [rowSelection, setRowSelection] = useState({})
    const [globalFilter, setGlobalFilter] = useState('')

    const columnHelper = createColumnHelper<PremioInstaTypeWithAction>()

    const columns = useMemo<ColumnDef<PremioInstaTypeWithAction, any>[]>(
        () => [
          columnHelper.accessor('producto', {
            header: 'PRODUCT',
            cell: ({ row }) => 
                {row.original.producto}
          }),
          columnHelper.accessor('price', {
            header: 'PRICE',
            cell: ({ row }) => {row.original.price}
          }),
          columnHelper.accessor('qty', {
            header: 'QTY',
            cell: ({ row }) => 
                {row.original.qty}
          }),
          columnHelper.accessor('total', {
            header: 'TOTAL',
            cell: ({ row }) => {row.original.total}
          })
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
      )
    
      const table = useReactTable({
        data: data as productosType[],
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
        <div className='container'>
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
                        No se encontro ningun registro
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
        </div>

    )
}
