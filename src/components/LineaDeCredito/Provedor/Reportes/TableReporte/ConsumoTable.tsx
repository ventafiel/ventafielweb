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

// Definición del tipo de dato para el reporte, con todos los campos
export type ConsumoData = {
  tipo_comprobante: number;
  sucursal: string;
  ncf: string;
  fecha: string;
  rnc_cliente: string;
  nombre_cliente: string | null;
  rnc_empresa: string;
  nombre_empresa: string | null;
  nombre_tipo: string | null;
  terminal_nombre: string | null;
  status: string | null;
  terminal: string;
  monto: number;
  itbis: number;
  usuario: string;
  codigo_producto: string;
  producto: string;
  referencia: string;
  cantidad: number;
  clienteid: number;
  tarjetaid: string;
  nombre_tarjeta: string;
  areaid: number;
  identificacion: string;
  total: number;
  placa: string;
  kilometraje: number;
  vehiculo: string;
  rendimiento: number;
  grupo: string;
  total_credito: number;
  total_prepago: number;
  zona: string | null;
  grupo_terminal: string | null;
  admin_nombre: string;
  tarjeta_cero: string;
  visible_tarjeta_cero: string;
  referencia1: string;
  referencia2: string;
  referencia3: string;
  cedula: string | null;
  consumidor_fisico: string | null;
  formapago: string;
}

// Función de filtro difuso para búsqueda en la tabla
export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })
  
return itemRank.passed
}

const columnHelper = createColumnHelper<ConsumoData>()

interface ConsumoTableProps {
  data: ConsumoData[]
  globalFilter: string
  setGlobalFilter: (value: string) => void
  params: {
    rows: number
    page: number
    total: string
  }
  setParams: (updater: (prevData: any) => any) => void
}

const ConsumoTable: React.FC<ConsumoTableProps> = ({
  data,
  globalFilter,
  setGlobalFilter,
  params,
  setParams
}) => {
  const [rowSelection, setRowSelection] = useState({})

  // Definición de columnas, incluyendo los campos adicionales
  const columns = useMemo(() => [
    columnHelper.accessor('ncf', {
      header: 'NÚMERO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.ncf}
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
    columnHelper.accessor('rnc_cliente', {
      header: 'CEDULA',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.rnc_cliente}
        </Typography>
      )
    }),
    columnHelper.accessor('nombre_cliente', {
      header: 'Nombre',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.nombre_cliente}
        </Typography>
      )
    }),

    // columnHelper.accessor('referencia', {
    //   header: 'REFERENCIA',
    //   cell: ({ row }) => (
    //     <Typography className='font-medium' color='text.primary'>
    //       {row.original.referencia}
    //     </Typography>
    //   )
    // }),
    columnHelper.accessor('nombre_tarjeta', {
      header: 'TARJETAHABIENTE',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.nombre_tarjeta}
        </Typography>
      )
    }),

    // columnHelper.accessor('identificacion', {
    //   header: 'IDENTIFICACIÓN',
    //   id: 'identificacion_id',
    //   cell: ({ row }) => (
    //     <Typography className='font-medium' color='text.primary'>
    //       {row.original.identificacion}
    //     </Typography>
    //   )
    // }),
    columnHelper.accessor('producto', {
      header: 'PRODUCTO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.producto}
        </Typography>
      )
    }),
    columnHelper.accessor('tarjetaid', {
      header: 'TARJETA',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.tarjetaid}
        </Typography>
      )
    }),
    columnHelper.accessor('cantidad', {
      header: 'CANTIDAD',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.cantidad.toFixed(2)}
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

    //Deshabilitando la columna IMPUESTO
    // columnHelper.accessor('itbis', {
    //   header: 'Inpuesto',
    //   cell: ({ row }) => (
    //     <Typography className='font-medium' color='text.primary'>
    //       {row.original.cantidad.toFixed(2)}
    //     </Typography>
    //   )
    // }),

    columnHelper.accessor('total', {
      header: 'TOTAL',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          ${(row.original.total??0).toFixed(2)}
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
    columnHelper.accessor('usuario', {
      header: 'OPERADORIO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.usuario}
        </Typography>
      )
    }),
  
    columnHelper.accessor('grupo', {
      header: 'GRUPO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.grupo}
        </Typography>
      )
    }),
    
    //TODO se pidio que sea retirado el kilometraje por que hiria a otra pantalla ticket 109593
    // columnHelper.accessor('kilometraje', {
    //   header: 'KILOMETRAJE',
    //   cell: ({ row }) => (
    //     <Typography className='font-medium' color='text.primary'>
    //       {(row.original.kilometraje?? 0 ).toFixed(2)}
    //     </Typography>
    //   )
    // }),
    columnHelper.accessor('rendimiento', {
      header: 'RENDIMIENTO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {(row.original.rendimiento??0).toFixed(2)}
        </Typography>
      )
    }),
    columnHelper.accessor('status', {
      header: 'EST',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.status}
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
    columnHelper.accessor('consumidor_fisico', {
      header: 'CONSUMIDOR FISICO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.consumidor_fisico}
        </Typography>
      )
    }),
  ], [])

  // Instancia de la tabla
  const table = useReactTable({
    data,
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
    <>
      {/* Tabla */}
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

      {/* Paginación */}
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
        onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
      />
    </>
  )
}

export default ConsumoTable
