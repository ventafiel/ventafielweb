'use client'

import React, { useMemo, useState, useEffect } from 'react'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import Card from '@mui/material/Card'
import Avatar from '@mui/material/Avatar'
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
import { Box, Chip } from '@mui/material'
import OptionMenu from '@/@core/components/option-menu'

export type Activo = {
  id: number
  numero: string
  nombre: string
  categoria: string
  precio: string
  estado: string
  descripcion: string
  avatar?: string
}


export const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(String(row.getValue(columnId)), String(value))

  addMeta({ itemRank })

  return itemRank.passed
}

// Column Helper
const columnHelper = createColumnHelper<Activo>()

interface ActivosTableProps {
  data: Activo[]
  searchTerm: string
}

const ActivosTable: React.FC<ActivosTableProps> = ({ data, searchTerm }) => {
  const [globalFilter, setGlobalFilter] = useState(searchTerm)

  const [menuState, setMenuState] = useState<{
    anchorEl: HTMLElement | null;
    rowId: number | null;
  }>({
    anchorEl: null,
    rowId: null
  })

  const [params, setParams] = useState({
    rows: 10,
    page: 0,
    total: '0'
  })

  useEffect(() => {
    setGlobalFilter(searchTerm)
  }, [searchTerm])

  useEffect(() => {
    setParams(prev => ({
      ...prev,
      total: data.length.toString()
    }))
  }, [data])

  // Manejamos la apertura del menú con el nuevo estado
  // const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, rowId: number) => {
  
  //   event.stopPropagation()
  //   setMenuState({
  //     anchorEl: event.currentTarget,
  //     rowId
  //   })
  // }

  // Cerramos el menú
  const handleMenuClose = () => {
    setMenuState({
      anchorEl: null,
      rowId: null
    })
  }

  const handleMenuSelect = (option: string, rowId: number) => {
    console.log(`Select ${option} for row ${rowId}`)
    handleMenuClose()
  }

  const columns = useMemo(() => [

    {
      id: 'actions',
      header: 'ACTION',
      cell: ({ row }: { row: any }) => {
        const rowId = row.original.id

        const options = [
          { text: 'Editar', menuItemProps: { onClick: () => handleMenuSelect('edit', rowId) } },
          { text: 'Ver detalles', menuItemProps: { onClick: () => handleMenuSelect('view', rowId) } },
          { text: 'Eliminar', menuItemProps: { onClick: () => handleMenuSelect('delete', rowId) } }
        ]

        return (
          <OptionMenu
            icon="tabler-dots-vertical"
            options={options}
            iconButtonProps={{ size: 'small' }}
          />
        )
      },
      enableSorting: false
    },
    columnHelper.accessor('nombre', {
      header: 'NOMBRE',
      cell: ({ row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar src={row.original.avatar} alt={row.original.nombre} sx={{ width: 40, height: 40, mr: 2 }} />
          <Typography className='font-medium' color='text.primary'>
            {row.original.nombre}
          </Typography>
        </Box>
      )
    }),
    columnHelper.accessor('categoria', {
      header: 'CATEGORÍA',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.categoria}
        </Typography>
      )
    }),
    columnHelper.accessor('precio', {
      header: 'PRECIO',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.precio}
        </Typography>
      )
    }),
    columnHelper.accessor('estado', {
      header: 'ESTADO',
      cell: ({ row }) => (
        <Chip
          label={row.original.estado}
          color={row.original.estado === 'Activo' ? 'success' : 'default'}
          size="small"
          sx={{
            fontWeight: 500,
            textTransform: 'capitalize',
            fontSize: '0.75rem'
          }}
        />
      )
    }),
    columnHelper.accessor('descripcion', {
      header: 'DESCRIPCIÓN',
      cell: ({ row }) => (
        <Typography className='font-medium' color='text.primary'>
          {row.original.descripcion}
        </Typography>
      )
    })
  ], [menuState.anchorEl, menuState.rowId])

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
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
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getCoreRowModel: getCoreRowModel(),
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

export default ActivosTable
