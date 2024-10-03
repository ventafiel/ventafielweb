'use client'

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
import { useParams, useSearchParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetOrdenesDetalles } from '@/libs/ShoppingApi/OrdenesRequest'
import Typography from '@mui/material/Typography'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { Checkbox } from '@mui/material'

type UsersTypeWithAction = any & {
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

export default function OrdenesDetailTable({ dataTable }: { dataTable: any }) {

  const getAvatar = (params: Pick<any, 'imageUrl' | 'nombre'>) => {
    const { imageUrl } = params

    if (imageUrl) {
      return <CustomAvatar src={imageUrl} skin='light' size={34} />
    } else {
      return (
        <CustomAvatar skin='light' size={34}>
          {/* {getInitials(nombre as string)} */}
        </CustomAvatar>
      )
    }
  }

  const search = useSearchParams()
  const orden = search.get('orden')
  const params = useParams()

  //const valor = JSON.parse(localStorage.getItem('Values')!)

  const [data, setData] = useState(...[dataTable])

  // useEffect(() => {
  //   setData(...[dataTable])
  // }, [dataTable])

  useEffect(() => {
    GetOrdenesDetalles(orden)
      .then(result => {
        setData(result.order_details)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [orden])

  const [rowSelection, setRowSelection] = useState({})
  const [globalFilter, setGlobalFilter] = useState('')

  const columnHelper = createColumnHelper<UsersTypeWithAction>()

  const columns = useMemo<ColumnDef<UsersTypeWithAction, productosType>[]>(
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
              onChange: row.getToggleSelectedHandler(),
            }}
            
          />
        )
      },
      columnHelper.accessor('producto', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Producto,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
             {getAvatar({ imageUrl: row.original.image, nombre: row.original.NombreProducto })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.NombreProducto}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('Monto', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Precio,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.FotoProducto, reviewer: row.original.product })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                ${row.original.Monto}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('qty', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.QTY,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.FotoProducto, reviewer: row.original.product })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.QTY}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('total', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Total,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.FotoProducto, reviewer: row.original.product })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                ${row.original.Monto}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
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
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Noseencontroningunregistro}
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
