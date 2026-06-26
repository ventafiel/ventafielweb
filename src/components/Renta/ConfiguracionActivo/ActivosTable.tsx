'use client'

import React, { useCallback, useMemo, useState, useEffect } from 'react'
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
  getSortedRowModel,
} from '@tanstack/react-table'
import type { FilterFn, Table } from '@tanstack/react-table'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { Box, Chip, Tooltip } from '@mui/material'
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

const columnHelper = createColumnHelper<Activo>()

interface ActivosTableProps {
  data: Activo[]
  searchTerm: string
  rowsPerPage: number
  loading: boolean
  error: string | null
  onDelete: (id: number) => Promise<void>
  onEdit: (activo: Activo) => void
  onView: (id: number) => void 
  onCalendar: (activo: Activo) => void
  onToggleStatus: (activo: Activo) => void
}

const ActivosTable: React.FC<ActivosTableProps> = ({ data, searchTerm, rowsPerPage, loading, error, onDelete, onEdit, onView, onCalendar, onToggleStatus }) => {
  const [globalFilter, setGlobalFilter] = useState(searchTerm)

  const [params, setParams] = useState({
    rows: rowsPerPage,
    page: 1,
    total: '0',
  })

  useEffect(() => {
    setGlobalFilter(searchTerm)
    setParams((prev) => ({ ...prev, page: 1 }))
  }, [searchTerm])

  useEffect(() => {
    setParams((prev) => ({
      ...prev,
      total: data.length.toString(),
    }))
  }, [data])

  const handleMenuClose = useCallback(() => {}, [])

  const handleMenuSelect = useCallback((option: string, rowId: number, rowData: Activo) => {
    switch (option) {
      case 'Ver':
        onView(rowId)
        break
      case 'Editar':
        onEdit(rowData)
        break
      case 'Eliminar':
        onDelete(rowId) // Eliminación directa sin confirmación
        break
      case 'Calendario':
        onCalendar(rowData)
        break
      case 'Activar':     // estos case son para el mismo boton de activar y desactivar
      case 'Desactivar':  // hacen la misma funcion pero con un texto diferente
        onToggleStatus(rowData)

        break
      default:
        break
    }
    
    handleMenuClose()
  }, [handleMenuClose, onCalendar, onDelete, onEdit, onToggleStatus, onView])

  const columns = useMemo(
    () => [
      {
        id: 'actions',
        header: 'ACCIONES',
        cell: ({ row }: { row: any }) => {
          const rowId = row.original.id
          const rowData = row.original

          const isActivo = rowData.estado === 'Activo';
          const toggleText = isActivo ? 'Desactivar' : 'Activar';
          const icon = isActivo ? <i className='tabler-ban text-[20px] mr-2' /> : <i className='tabler-upload text-[30px] mr-2' />;

          const options = [
            { text: 'Ver', icon: <i className='tabler-file-text text-[20px] p-2 mr-2' />, menuItemProps: { onClick: () => handleMenuSelect('Ver', rowId, rowData) } },
            { text: 'Editar', icon: <i className='tabler-edit text-[20px] mr-2' />, menuItemProps: { onClick: () => handleMenuSelect('Editar', rowId, rowData) } },
            { text: 'Eliminar', icon: <i className='tabler-trash text-[20px] mr-2' />, menuItemProps: { onClick: () => handleMenuSelect('Eliminar', rowId, rowData) } },
            { text: 'Calendario', icon: <i className='tabler-calendar text-[20px] mr-2' />, menuItemProps: { onClick: () => handleMenuSelect('Calendario', rowId, rowData) } },
            { text: toggleText, icon: icon, menuItemProps: { onClick: () => handleMenuSelect(toggleText, rowId, rowData) } },
          ]

          return (
            <Box sx={{ pl: 2 }}> {/* Añadimos padding a la izquierda para separar los íconos */}
              <OptionMenu icon="tabler-dots-vertical" options={options} iconButtonProps={{ size: 'small' }} />
            </Box>
          )
        },
        enableSorting: false,
      },
      columnHelper.accessor('numero', {
        header: 'NÚMERO',
        cell: ({ row }) => (
          <Typography className="font-medium" color="text.primary">
            {row.original.numero}
          </Typography>
        ),
      }),
      columnHelper.accessor('nombre', {
        header: 'NOMBRE',
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar
              src={row.original.avatar || '/images/default-avatar.png'}
              alt={row.original.nombre}
              sx={{ width: 40, height: 40, mr: 2 }}
            />
            <Typography className="font-medium" color="text.primary">
              {row.original.nombre}
            </Typography>
          </Box>
        ),
      }),
      columnHelper.accessor('categoria', {
        header: 'CATEGORÍA',
        cell: ({ row }) => (
          <Typography className="font-medium" color="text.primary">
            {row.original.categoria}
          </Typography>
        ),
      }),
      columnHelper.accessor('precio', {
        header: 'PRECIO',
        cell: ({ row }) => (
          <Typography className="font-medium" color="text.primary">
            {row.original.precio}
          </Typography>
        ),
      }),
      columnHelper.accessor('estado', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Chip
            label={row.original.estado}
            color={row.original.estado === 'Activo' ? 'success' : 'default'}
            variant='tonal'
            size="small"
            sx={{
              fontWeight: 500,
              textTransform: 'capitalize',
              fontSize: '0.75rem',
            }}
          />
        ),
      }),

      // Mantiene compacta la tabla y deja la descripcion completa en hover.
      columnHelper.accessor('descripcion', {
        header: 'DESCRIPCIÓN',
        cell: ({ row }) => (
          <Tooltip title={row.original.descripcion || ''}>
            <Typography
              className="font-medium"
              color="text.primary"
              sx={{
                maxWidth: 280,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {row.original.descripcion}
            </Typography>
          </Tooltip>
        ),
      }),
    ],
    [handleMenuSelect]
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: rowsPerPage,
      },
    },
    globalFilterFn: fuzzyFilter,
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
  })

  useEffect(() => {
    table.setPageSize(rowsPerPage)
    table.setPageIndex(0)
    setParams((prev) => ({ ...prev, rows: rowsPerPage, page: 1 }))
  }, [rowsPerPage, table])

  return (
    <Card>
      <div className="overflow-x-auto">
        <table className={tableStyles.table}>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>
                    {header.isPlaceholder ? null : (
                      <div
                        className={classnames({
                          'flex items-center': header.column.getIsSorted(),
                          'cursor-pointer select-none': header.column.getCanSort(),
                        })}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{
                          asc: <i className="tabler-chevron-up text-xl" />,
                          desc: <i className="tabler-chevron-down text-xl" />,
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
                <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                  <Typography>Cargando activos...</Typography>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                  <Typography color="error">{error}</Typography>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                  <Typography>No hay datos disponibles</Typography>
                </td>
              </tr>
            ) : (
              table
                .getRowModel()
                .rows
                .map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        component={() => (
          <TablePaginationComponentv2
            table={table as unknown as Table<unknown>}
            total={table.getFilteredRowModel().rows.length}
            onChange={(newPage) => setParams((prev) => ({ ...prev, page: newPage }))}
            selectedPage={params.page}
          />
        )}
        count={table.getFilteredRowModel().rows.length}
        rowsPerPage={table.getState().pagination.pageSize}
        page={table.getState().pagination.pageIndex}
        onPageChange={(_, page) => {
          table.setPageIndex(page)
          setParams((prev) => ({ ...prev, page: page + 1 }))
        }}
        onRowsPerPageChange={(e) => {
          const newSize = Number(e.target.value)
          
          table.setPageSize(newSize)
          table.setPageIndex(0)
          setParams((prev) => ({ ...prev, rows: newSize, page: 1 }))
        }}
      />
    </Card>
  )
}

export default ActivosTable
