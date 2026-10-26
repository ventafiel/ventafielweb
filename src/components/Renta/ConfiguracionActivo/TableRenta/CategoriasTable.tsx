'use client'

import React, { useCallback, useMemo, useState, useEffect } from 'react'
import Typography from '@mui/material/Typography'
import TablePagination from '@mui/material/TablePagination'
import Card from '@mui/material/Card'
import Avatar from '@mui/material/Avatar'
import { rankItem } from '@tanstack/match-sorter-utils'
import type {
  ColumnDef,
  Row,
  Table
} from '@tanstack/react-table';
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
import tableStyles from '@core/styles/table.module.css'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { Box, Chip } from '@mui/material'
import OptionMenu from '@/@core/components/option-menu'
import { DeleteActivosCategoriaById } from '@/libs/RentaApi/CategoriasRequest'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'

// Interfaz para los datos de la categoría
interface Categoria {
  id: number
  empresaId: number
  nombre: string
  estado: string
  descripcion: string
  avatar?: string
}

// Props del componente
interface CategoriaTableProps {
  data: Categoria[]
  searchTerm: string
  rowsPerPage: number
  loading: boolean
  error: string | null
  onDeleteSuccess?: (id: number) => void
  onEdit?: (categoria: Categoria) => void // Nueva prop para edición
  onView?: (categoria: Categoria) => void
}

const columnHelper = createColumnHelper<Categoria>()

const CategoriaTable: React.FC<CategoriaTableProps> = ({ data, searchTerm, rowsPerPage, loading, error, onDeleteSuccess, onEdit, onView }) => {
  const [globalFilter, setGlobalFilter] = useState<string>(searchTerm)

  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [params, setParams] = useState<{
    rows: number
    page: number
    total: string
  }>({
    rows: rowsPerPage,
    page: 1,
    total: '0'
  })

  useEffect(() => {
    setGlobalFilter(searchTerm)
    setParams(prev => ({ ...prev, page: 1 }))
  }, [searchTerm])

  useEffect(() => {
    setParams(prev => ({
      ...prev,
      total: data.length.toString()
    }))
  }, [data])

  // const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, rowId: number): void => {
  //   event.stopPropagation()
  //   setMenuState({
  //     anchorEl: event.currentTarget,
  //     rowId
  //   })
  // }

  const handleMenuClose = useCallback((): void => {}, [])

  const handleMenuSelect = useCallback(async (option: string, rowId: number, row: Categoria): Promise<void> => {
    if (option === 'delete') {
      try {
        const response = await DeleteActivosCategoriaById({ id: rowId, usuarioid: valor.usuarioid, empresaid: valor.empresaId })

        console.log(response.message)

        if (onDeleteSuccess) {
          onDeleteSuccess(rowId)
        }
      } catch (err) {
        if (err instanceof Error) {
          throw new Error(`Error al eliminar: ${err.message}`)
        }

        throw new Error('Error desconocido al eliminar')
      }
    } else if (option === 'view' && onView) {
      onView(row)
    } else if (option === 'edit' && onEdit) {
      onEdit(row)
    } else {
      console.warn('Opción no válida en handleMenuSelect', option)
    }

    handleMenuClose()
  }, [handleMenuClose, onDeleteSuccess, onEdit, onView, valor.empresaId, valor.usuarioid])

  const columns = useMemo<ColumnDef<Categoria, any>[]>(() => [
    {
      id: 'actions',
      header: 'ACCIONES',
      cell: ({ row }: { row: Row<Categoria> }) => {
        const rowId = row.original.id

        const options = [
          {
            text: 'Editar',
            icon: 'tabler-edit text-[22px]',
            accionId: ACTION_IDS.EDITAR_CATEGORIA_RENTA,
            menuItemProps: {
              onClick: () => handleMenuSelect('edit', rowId, row.original)
            }
          },
          {
            text: 'Ver detalles',
            icon: 'tabler-eye text-[22px]',
            accionId: ACTION_IDS.VER_CATEGORIA_RENTA,
            menuItemProps: {
              onClick: () => handleMenuSelect('view', rowId, row.original)
            }
          },
          {
            text: 'Eliminar',
            icon: 'tabler-trash text-[22px]',
            accionId: ACTION_IDS.ELIMINAR_CATEGORIA_RENTA,
            menuItemProps: {
              onClick: () => handleMenuSelect('delete', rowId, row.original)
            }
          }
        ]

        return (
          <PermisosAcciones options={options}>
            {(filteredOptions) => (
              <OptionMenu
                iconClassName="text-[22px] text-textSecondary"
                options={filteredOptions.length > 0 ? filteredOptions : options}
              />
            )}
          </PermisosAcciones>
        )
      },
      enableSorting: false
    },
    columnHelper.accessor('nombre', {
      header: 'CATEGORÍA',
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
        <Typography className="font-medium" color="text.primary">
          {row.original.descripcion}
        </Typography>
      )
    })
  ], [handleMenuSelect])

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: rowsPerPage
      }
    },
    globalFilterFn: (row, columnId, value) => {
      const itemRank = rankItem(String(row.getValue(columnId)), String(value))

      return itemRank.passed
    },
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    filterFns: {
      fuzzy: (row, columnId, value, addMeta) => {
        const itemRank = rankItem(String(row.getValue(columnId)), value)

        addMeta({ itemRank })

        return itemRank.passed
      }
    }
  })

  useEffect(() => {
    table.setPageSize(rowsPerPage)
    table.setPageIndex(0)
    setParams(prev => ({ ...prev, rows: rowsPerPage, page: 1 }))
  }, [rowsPerPage, table])

  return (
    <Card>
      <div className="overflow-x-auto">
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
                          asc: <i className="tabler-chevron-up text-xl" />,
                          desc: <i className="tabler-chevron-down text-xl" />
                        }[header.column.getIsSorted() as string] ?? null}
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
                  <Typography>Cargando categorías...</Typography>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                  <Typography color="error">{error}</Typography>
                </td>
              </tr>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className="text-center">
                  No hay datos disponibles
                </td>
              </tr>
            ) : (
              table
                .getRowModel()
                .rows
                .map(row => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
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
            onChange={(newPage: number) => setParams(prev => ({ ...prev, page: newPage }))}
            selectedPage={params.page}
          />
        )}
        count={table.getFilteredRowModel().rows.length}
        rowsPerPage={table.getState().pagination.pageSize}
        page={table.getState().pagination.pageIndex}
        onPageChange={(_, page: number) => {
          table.setPageIndex(page)
          setParams(prev => ({ ...prev, page: page + 1 }))
        }}
        onRowsPerPageChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const newSize = Number(e.target.value)

          table.setPageSize(newSize)
          table.setPageIndex(0)
          setParams(prev => ({ ...prev, rows: newSize, page: 1 }))
        }}
      />
    </Card>
  )
}

export default CategoriaTable
