'use client'

import React, { useMemo, useState } from 'react'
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

// 1. Definimos el tipo de dato para esta tabla
export type TarjetaRecargaData = {
  id: number
  fecha: string
  tarjetahabiente: string
  tarjetaID: string
  monto: number
  concepto: string
  uniqueId?: string
}

// 2. Filtro fuzzy para la búsqueda global
export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(String(row.getValue(columnId)), String(value))

  addMeta({ itemRank })
  
  return itemRank.passed
}

// 3. Column Helper
const columnHelper = createColumnHelper<TarjetaRecargaData>()

// 4. Interfaz para las props, agregando loading y error
interface TarjetasRecargasTableProps {
  data: TarjetaRecargaData[]
  globalFilter?: string
  setGlobalFilter?: (value: string) => void
  params: {
    rows: number
    page: number
    total: string
  }
  setParams: (updater: (prevData: any) => any) => void
  loading?: boolean // Nuevo prop opcional
  error?: string | null // Nuevo prop opcional
}

const TarjetasRecargasTable: React.FC<TarjetasRecargasTableProps> = ({
  data,
  globalFilter,
  setGlobalFilter,
  params,
  setParams,
  loading,
  error
}) => {
  const [rowSelection, setRowSelection] = useState({})

  // 5. Definición de columnas
  const columns = useMemo(() => [
    columnHelper.accessor('fecha', {
      header: 'FECHA',
      cell: ({ row }) => {
        const date = new Date(row.original.fecha)

        const formattedDate = date.toLocaleDateString('es-ES', { 
          day: '2-digit', 
          month: '2-digit', 
          year: 'numeric' 
        })

        return (
          <Typography className='font-medium' color='text.primary'>
            {formattedDate}
          </Typography>
        )
      }
    }),
    columnHelper.accessor('tarjetahabiente', {
      header: 'TARJETAHABIENTE',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.tarjetahabiente}
        </Typography>
      )
    }),
    columnHelper.accessor('tarjetaID', {
      header: 'TARJETA ID',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.tarjetaID}
        </Typography>
      )
    }),
    columnHelper.accessor('monto', {
      header: 'MONTO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          ${row.original.monto.toFixed(2)}
        </Typography>
      )
    }),
    columnHelper.accessor('concepto', {
      header: 'CONCEPTO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.concepto}
        </Typography>
      )
    })
  ], [])

  // 6. Configuración de la tabla
  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      rowSelection,
      globalFilter: globalFilter ?? '' 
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
    onGlobalFilterChange: setGlobalFilter ? setGlobalFilter : undefined,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  // 7. Render de la tabla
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
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  <Typography>Cargando datos...</Typography>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  <Typography color="error">{error}</Typography>
                </td>
              </tr>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  <Typography>No se encontraron recargas para los filtros seleccionados</Typography>
                </td>
              </tr>
            ) : (
              table
                .getRowModel()
                .rows.slice(0, table.getState().pagination.pageSize)
                .map(row => (
                  <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <TablePagination
        component={() => (
          <TablePaginationComponentv2
            table={table as unknown as Table<unknown>}
            total={Number(params.total)}
            onChange={(newPage) => setParams(prev => ({ ...prev, page: newPage }))}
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
        onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
      />
    </>
  )
}

export default TarjetasRecargasTable
