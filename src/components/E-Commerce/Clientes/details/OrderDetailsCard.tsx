'use client'

import { useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'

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

// Component Imports
// Style Imports
import tableStyles from '@core/styles/table.module.css'
import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'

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

type dataType = {
  productName: string
  productImage: string
  brand: string
  price: number
  quantity: number
  total: number
}


// Column Definitions
const columnHelper = createColumnHelper<dataType>()

const OrderTable = () => {
  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState([])
  const [globalFilter, setGlobalFilter] = useState('')

  const columns = useMemo<ColumnDef<dataType, any>[]>(
    () => [
      columnHelper.accessor('productName', {
        header: 'Producto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <img src={row.original.productImage} alt={row.original.productName} height={34} className='rounded' />
            <div className='flex flex-col items-start'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.productName}
              </Typography>
              <Typography variant='body2'>{row.original.brand}</Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('quantity', {
        header: 'Cantidad',
        cell: ({ row }) => <Typography>{`${row.original.quantity}`}</Typography>
      }),
      columnHelper.accessor('price', {
        header: 'Precio',
        cell: ({ row }) => <Typography>{`$${row.original.price}`}</Typography>
      }),
      columnHelper.accessor('total', {
        header: 'Total',
        cell: ({ row }) => <Typography>{`$${row.original.total}`}</Typography>
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as dataType[],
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
          <tbody className='border-be'>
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
  )
}

const OrderDetailsCard = () => {
  // UI superior de selección de producto/cantidad para asemejar el diseño
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [qty, setQty] = useState<number>(1)

  return (
    <Card>
      <CardHeader
        title='Crear orden de compra'
      />
      <CardContent className='flex flex-col gap-4'>
        <div className='grid grid-cols-12 gap-4 items-center'>
          <div className='col-span-12 md:col-span-6'>
            <Typography variant='caption' className='block mb-2'>PRODUCTO</Typography>
            <CustomTextField
              select
              fullWidth
              placeholder='Producto'
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <MenuItem value=''>Producto</MenuItem>
              <MenuItem value='oneplus'>OnePlus 7 Pro</MenuItem>
              <MenuItem value='mouse'>Magic Mouse</MenuItem>
              <MenuItem value='chair'>Wooden Chair</MenuItem>
              <MenuItem value='jorden'>Air Jorden</MenuItem>
            </CustomTextField>
          </div>
          <div className='col-span-6 md:col-span-2'>
            <Typography variant='caption' className='block mb-2'>CANTIDAD</Typography>
            <CustomTextField
              type='text'
              fullWidth
              placeholder='Cantidad'
              value={qty === 0 ? '' : formatNumberInput(qty)}
              onChange={(e) => {
                const raw = e.target.value.trim()

                setQty(raw === '' ? 0 : parseNumberInput(e.target.value))
              }}
            />
          </div>
          <div className='col-span-6 md:col-span-2 flex items-end '>
            <Button variant='contained' fullWidth>
              + Añadir Producto
            </Button>
          </div>
        </div>
      </CardContent>
      <OrderTable />
      <CardContent className='flex justify-end'>
        <div>
          <div className='flex items-center gap-12'>
            <Typography color='text.primary' className='min-is-[100px]'>
              Subtotal:
            </Typography>
            <Typography color='text.primary' className='font-medium'>
              $2,093
            </Typography>
          </div>
          <div className='flex items-center gap-12'>
            <Typography color='text.primary' className='min-is-[100px]'>
              Tarifa de envío:
            </Typography>
            <Typography color='text.primary' className='font-medium'>
              $2
            </Typography>
          </div>
          <div className='flex items-center gap-12'>
            <Typography color='text.primary' className='min-is-[100px]'>
              Impuestos:
            </Typography>
            <Typography color='text.primary' className='font-medium'>
              $28
            </Typography>
          </div>
          <div className='flex items-center gap-12'>
            <Typography color='text.primary' className='font-medium min-is-[100px]'>
              Total:
            </Typography>
            <Typography color='text.primary' className='font-medium'>
              $2113
            </Typography>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default OrderDetailsCard
