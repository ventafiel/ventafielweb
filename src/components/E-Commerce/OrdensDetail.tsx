'use client'

import { useMemo } from 'react'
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
import { rankItem } from '@tanstack/match-sorter-utils'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import Typography from '@mui/material/Typography'
import TablePaginationComponent from '@components/TablePaginationComponent'
import { useParams } from 'next/navigation'

import CustomAvatar from '@/@core/components/mui/Avatar'
import { TraduccionPages } from '@/utils/TraduccionPages'
import type { productosType } from '@/types/apps/Shopping/Ordenes'

type UsersTypeWithAction = any & { action?: string }
type Props = {
  dataTable: productosType[]
  currencyCode?: string
}

const columnHelper = createColumnHelper<UsersTypeWithAction>()

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

const formatCurrency = (value: number, currencyCode = 'DOP') => {
  const normalizedCurrency = currencyCode === 'USD' ? 'USD' : 'DOP'

  return new Intl.NumberFormat(normalizedCurrency === 'USD' ? 'en-US' : 'es-DO', {
    style: 'currency',
    currency: normalizedCurrency
  }).format(Number(value) || 0)
}

const getNormalizedUom = (uom?: string | null) => (uom ? String(uom).trim().toUpperCase() : '')

const isNonUnitUom = (uom?: string | null) => {
  const normalized = getNormalizedUom(uom)

  return Boolean(normalized && normalized !== 'UND')
}

const getEffectiveQty = (item: productosType) => {
  if (isNonUnitUom(item.UOM) && item.QTYDecimal !== null && item.QTYDecimal !== undefined) {
    return Number(item.QTYDecimal) || 0
  }

  return Number(item.QTY ?? 0)
}

const formatEffectiveQty = (item: productosType) => {
  const uom = getNormalizedUom(item.UOM)
  const qty = getEffectiveQty(item)

  if (isNonUnitUom(item.UOM)) {
    return `${qty.toFixed(2)} ${uom}`
  }

  return uom ? `${qty} ${uom}` : String(qty)
}

export default function OrdenesDetailTable({ dataTable, currencyCode = 'DOP' }: Props) {
  const params = useParams()

  const getAvatar = (p: { imageUrl?: string; nombre?: string }) => {
    if (p.imageUrl) return <CustomAvatar src={p.imageUrl} skin='light' size={34} />

    return <CustomAvatar skin='light' size={34} />
  }

  const columns = useMemo<ColumnDef<UsersTypeWithAction, productosType>[]>(
    () => [
      columnHelper.accessor('nombreproduct', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Producto,
        cell: ({ row }) => {
          const productName = row.original.nombreproduct || row.original.NombreProducto || 'Producto sin nombre'

          return (
            <div className='flex items-center gap-4'>
              {getAvatar({ imageUrl: row.original.image, nombre: productName })}
              <div className='flex flex-col'>
                <Typography color='text.primary' className='font-medium'>
                  {productName}
                </Typography>
              </div>
            </div>
          )
        }
      }),
      columnHelper.accessor('Monto', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Precio,
        cell: ({ row }) => {
          const uom = getNormalizedUom(row.original.UOM)
          const formattedPrice = formatCurrency(row.original.Monto ?? 0, currencyCode)

          return (
            <Typography color='text.primary' className='font-medium'>
              {isNonUnitUom(row.original.UOM) ? `${formattedPrice} / ${uom}` : formattedPrice}
            </Typography>
          )
        }
      }),
      columnHelper.accessor('qty', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.QTY,
        cell: ({ row }) => (
          <Typography color='text.primary' className='font-medium'>
            {formatEffectiveQty(row.original)}
          </Typography>
        )
      }),
      columnHelper.accessor('total', {
        header: TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Total,
        cell: ({ row }) => {
          const itemTotal = Number(row.original.Monto ?? 0) * getEffectiveQty(row.original)

          return (
            <Typography color='text.primary' className='font-medium'>
              {formatCurrency(itemTotal, currencyCode)}
            </Typography>
          )
        }
      })
    ],
    [params, currencyCode]
  )

  const table = useReactTable({
    data: (dataTable ?? []) as productosType[],
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection: {}, globalFilter: '' },
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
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

          {table.getRowModel().rows.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  {TraduccionPages(params)?.Compras.ComprasSubMenu.OrderDetails.Noseencontroningunregistro}
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {table.getRowModel().rows.map(row => (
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
      <TablePaginationComponent table={table} />
    </div>
  )
}
