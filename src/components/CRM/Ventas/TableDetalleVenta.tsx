'use client'

// React Imports
import { useState, useMemo, useEffect } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'

import TablePagination from '@mui/material/TablePagination'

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
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import { GetReferimientos } from '@/libs/ReferimientosAPi/ReferimientosRequest'

import { Chip } from '@mui/material'

import CustomAvatar from '@/@core/components/mui/Avatar'
import type { ItemType } from '@/types/apps/CRM/VentasTableTypes'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = ItemType & {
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

const columnHelper = createColumnHelper<ProductsTypesWithAction>()

const TableDetalleVenta = ({ detalle, total, mes }: { detalle?: ItemType[]; total?: number; mes?: string }) => {
  const [rowSelection, setRowSelection] = useState({})

  const [globalFilter, setGlobalFilter] = useState('')
  const [data, setData] = useState<Array<ItemType>>([])

  useEffect(() => {

    if (detalle) {

      setData(detalle.filter(d => d.amount > 0));
    } else {

      setData([]);
    }
  }, [detalle]);

  const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
    () => [
      columnHelper.accessor('date', {
        header: 'Fecha',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.date}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('amountFormat', {
        header: 'Monto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.amountFormat}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('sellerName', {
        header: 'Vendedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex'>
              <div className='mr-2'>{getAvatar({ avatar: '' })}</div>
              <div>
                <div>
                  <Typography className='font-medium' color='text.primary'>
                    {row.original.sellerName}
                  </Typography>
                </div>
                <div>
                  <Typography className='font-medium' color='text.secundary'></Typography>
                </div>
              </div>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tiempo', {
        header: 'Tiempo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tiempo == 'VIEJO' ? (
                  <Chip label={`C. ${row.original.tiempo}`} color='default' size='small' variant='tonal' />
                ) : row.original.tiempo == 'NUEVO' ? (
                  <Chip label={`C. ${row.original.tiempo}`} color='warning' size='small' variant='tonal' />
                ) : (
                  <Chip label={`C. ${row.original.tiempo}`} color='warning' size='small' variant='tonal' />
                )}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('qty', {
        header: 'equipos',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.qty}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tipoContrato', {
        header: 'facturacion',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipoContrato == 'Mensual' ? (
                  <Chip
                    label={`C. ${row.original.tipoContrato.toUpperCase()}`}
                    color='success'
                    size='small'
                    variant='tonal'
                  />
                ) : (
                  <Chip
                    label={`C. ${row.original.tipoContrato.toUpperCase()}`}
                    color='warning'
                    size='small'
                    variant='tonal'
                  />
                )}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('customerName', {
        header: 'clienteVenta',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.customerName}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('customerNo', {
        header: 'codigo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.customerNo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('service', {
        header: 'servicio',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.service}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('contract', {
        header: 'contrato',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.contract}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as ItemType[],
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

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  return (
    <>
      <div>
        <Card>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
            <div className='flex items-center justify-between gap-4'>
              <Typography variant='h4'>{mes}</Typography>

              <Typography variant='h4' className='ml-12'>
                Total de Ventas del Mes: {total}
              </Typography>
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
            </div>
          </CardContent>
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
            onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
          />
        </Card>
      </div>
    </>
  )
}

export default TableDetalleVenta
