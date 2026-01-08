'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  Card,
  CardContent,
  Typography,
  MenuItem,
  CircularProgress,
  Chip,
  Grid,
  TablePagination,
  Checkbox,
  Button
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import DialogCrearCategoriaDoctor from './DialogCrearCategoriaDoctor'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import classnames from 'classnames'
import tableStyles from '@core/styles/table.module.css'
import { rankItem } from '@tanstack/match-sorter-utils'
import OptionMenu from '@/@core/components/option-menu'
import { getCategoriasDoctores, deleteCategoriaDoctor } from '@/libs/Autorizaciones/AutorizacionesApi'

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

export type CategoriaDoctorType = {
  id?: number
  nombre?: string
  descripcion?: string
  color?: string
  estatus?: string
  cantidadDoctores?: number
}

type CategoriaDoctorColumnType = CategoriaDoctorType

const columnHelper = createColumnHelper<CategoriaDoctorColumnType>()

const TableCategoriaDoctores = () => {
  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<CategoriaDoctorType[]>([])
  const [loading, setLoading] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowsPerPage, setRowsPerPage] = useState(7)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editData, setEditData] = useState<CategoriaDoctorType | null>(null)

  // Estados para filtros
  const [searchTerm, setSearchTerm] = useState('')

  // Cargar datos de categorías de doctores
  useEffect(() => {
    loadCategoriasDoctores()
  }, [])

  const loadCategoriasDoctores = async () => {
    setLoading(true)

    try {
      // Llamada al API para obtener categorías de doctores
      const response = await getCategoriasDoctores()

      setData(response || [])
    } catch (error) {
      console.error('Error loading categorías de doctores:', error)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (categoria: CategoriaDoctorType) => {
    setEditData(categoria)
    setDialogOpen(true)
  }

  const handleDelete = async (categoria: CategoriaDoctorType) => {
    if (!categoria.id) return

    if (window.confirm(`¿Está seguro de que desea eliminar la categoría "${categoria.nombre}"?`)) {
      setLoading(true)

      try {
        const result = await deleteCategoriaDoctor(categoria.id)

        if (result) {
          loadCategoriasDoctores()
        } else {
          alert('Error al eliminar la categoría')
        }
      } catch (error) {
        console.error('Error al eliminar categoría:', error)
        alert('Error al eliminar la categoría')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditData(null)
  }

  const columns = useMemo<ColumnDef<CategoriaDoctorColumnType, any>[]>(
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
              onChange: row.getToggleSelectedHandler()
            }}
          />
        )
      },
      {
        id: 'Acciones',
        header: '',
        cell: ({ row }) => (
          <OptionMenu
            iconClassName="text-[22px] text-textSecondary"
            options={[
              {
                text: 'Editar',
                icon: 'tabler-edit text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary',
                  onClick: (e: React.MouseEvent) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleEdit(row.original)
                  }
                }
              },
              {
                text: 'Eliminar',
                icon: 'tabler-trash text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-error',
                  onClick: (e: React.MouseEvent) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleDelete(row.original)
                  }
                }
              }
            ]}
          />
        )
      },
      columnHelper.accessor('nombre', {
        header: 'NOMBRE',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 4,
                backgroundColor: row.original.color || '#ccc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}
            >
              <i className="tabler-stethoscope" />
            </div>
            <Typography className='font-medium' color='text.primary'>
              {row.original.nombre || 'N/A'}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('descripcion', {
        header: 'DESCRIPCIÓN',
        cell: ({ row }) => (
          <Typography
            className='font-medium'
            color='text.primary'
            sx={{ maxWidth: 400 }}
          >
            {row.original.descripcion || 'Sin descripción'}
          </Typography>
        )
      }),
      columnHelper.accessor('cantidadDoctores', {
        header: 'DOCTORES',
        cell: ({ row }) => (
          <Chip
            label={row.original.cantidadDoctores || 0}
            size="small"
            color="primary"
            variant="outlined"
          />
        )
      }),
      columnHelper.accessor('estatus', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Chip
            label={row.original.estatus == "ACT" ? 'Activo' : 'Inactivo'}
            size="small"
            color={row.original.estatus == "ACT" ? 'success' : 'error'}
            sx={{
              backgroundColor: row.original.estatus == "ACT" ? '#ddf6e8' : '#ffebee',
              color: row.original.estatus == "ACT" ? '#28c76f' : '#f44336',
              fontWeight: 'medium'
            }}
          />
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as CategoriaDoctorColumnType[],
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
        pageSize: 7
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

  useEffect(() => {
    table.setPageSize(rowsPerPage)
  }, [rowsPerPage, table])

  const [total, setTotal] = useState(0)

  useEffect(() => {
    setTotal(data.length)
  }, [data])

  return (
    <div>
      <Card className='mt-5'>
        <CardContent>
          <Typography variant='h2' component='h2'>
            Listado de Categorías de Doctores
          </Typography>
          {loading && (
            <div className="flex justify-center mt-4">
              <CircularProgress />
            </div>
          )}
        </CardContent>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <CustomTextField
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setGlobalFilter(e.target.value)
                }}
                fullWidth
                label='Buscar'
                placeholder='Buscar categoría'
              />
            </Grid>
          </Grid>
        </CardContent>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <Typography className='hidden sm:block'>Show</Typography>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={(e) => {
                  table.setPageSize(Number(e.target.value))
                  setRowsPerPage(Number(e.target.value))
                }}
                className='is-[70px]'
              >
                <MenuItem value='5'>5</MenuItem>
                <MenuItem value='7'>7</MenuItem>
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
              </CustomTextField>
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={() => {
                setEditData(null)
                setDialogOpen(true)
              }}
            >
              Crear Categoría
            </Button>
            <Buttonexport data={data} />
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
                    {loading ? (
                      <CircularProgress disableShrink />
                    ) : data.length === 0 ? (
                      <Typography variant='h6' color='textSecondary'>
                        NO DATA FOUND
                      </Typography>
                    ) : null}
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
          component={() =>
            <TablePaginationComponentv2
              table={table}
              total={total}
              onChange={(e) => {
                table.setPageIndex(e - 1)
              }}
              selectedPage={table.getState().pagination.pageIndex + 1}
            />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>

      <DialogCrearCategoriaDoctor
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSuccess={() => {
          loadCategoriasDoctores()
          handleCloseDialog()
        }}
        editData={editData}
      />
    </div>
  )
}

export default TableCategoriaDoctores
