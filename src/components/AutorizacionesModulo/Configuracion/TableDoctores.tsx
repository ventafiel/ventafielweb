'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  Card,
  CardContent,
  Typography,
  MenuItem,
  CircularProgress,
  Chip,
  Avatar,
  Grid,
  TablePagination,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@/configs/i18n'
import { useParams } from 'next/navigation'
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
import { getDoctoresByEmpresaId, deleteDoctor, getCategoriasDoctores } from '@/libs/Autorizaciones/AutorizacionesApi'

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

export type DoctorType = {
  id?: number
  nombre?: string
  especialidad?: string
  telefono?: string
  email?: string
  categoriaId?: number
  categoriaNombre?: string
  activo?: boolean
  foto?: string
}

type DoctorColumnType = DoctorType

const columnHelper = createColumnHelper<DoctorColumnType>()

const TableDoctores = () => {
  const { lang: locale } = useParams()
  const [data, setData] = useState<DoctorType[]>([])
  const [loading, setLoading] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowsPerPage, setRowsPerPage] = useState(7)
  const [categorias, setCategorias] = useState<any[]>([])

  // Estados para filtros
  const [searchTerm, setSearchTerm] = useState('')

  // Estados para dialog de confirmación de eliminación
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [doctorToDelete, setDoctorToDelete] = useState<any>(null)
  const [deleteError, setDeleteError] = useState(false)

  // Cargar categorías primero
  useEffect(() => {
    loadCategorias()
  }, [])

  // Cargar datos de doctores
  useEffect(() => {
    loadDoctores()
  }, [categorias])

  const loadCategorias = async () => {
    try {
      const response = await getCategoriasDoctores()

      setCategorias(response || [])
    } catch (error) {
      // Error al cargar categorías
    }
  }

  const loadDoctores = async () => {
    setLoading(true)

    try {
      // Obtener empresaId del localStorage
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      if (!empresaId) {
        setData([])

        return
      }

      // Llamada al API para obtener doctores
      const response = await getDoctoresByEmpresaId(empresaId)

      // Mapear los datos del API al formato esperado por la tabla
      const mappedData = (response || []).map((doctor: any) => {
        const categoria = categorias.find(cat => cat.id === doctor.categoriaDoctorID)

        return {
          id: doctor.doctorID,
          nombre: doctor.nombreDoctor || '',
          telefono: doctor.telefono || '',
          email: doctor.email || '',
          categoriaId: doctor.categoriaDoctorID,
          categoriaNombre: categoria?.nombre || 'Sin categoría',
          activo: doctor.estado === 'ACT' || doctor.estado === true,
          foto: doctor.imagesUrl || '',
          doctorID: doctor.doctorID,
          nombreDoctor: doctor.nombreDoctor,
          categoriaDoctorID: doctor.categoriaDoctorID,
          estado: doctor.estado,
          imagesUrl: doctor.imagesUrl,
          cedula: doctor.cedula || ''
        }
      })

      setData(mappedData)
    } catch (error) {
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteClick = (doctor: any) => {
    if (!doctor.doctorID) return
    setDoctorToDelete(doctor)
    setDeleteError(false)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!doctorToDelete) return
    setLoading(true)
    setDeleteDialogOpen(false)

    try {
      const result = await deleteDoctor(doctorToDelete.doctorID)

      if (result) {
        loadDoctores()
      } else {
        setDeleteError(true)
        setDeleteDialogOpen(true)
      }
    } catch (error) {
      setDeleteError(true)
      setDeleteDialogOpen(true)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
    setDoctorToDelete(null)
    setDeleteError(false)
  }

  const columns = useMemo<ColumnDef<DoctorColumnType, any>[]>(
    () => [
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
                  onClick: () => {
                    location.href = getLocalizedUrl(`/Autorizaciones/configuracion/AddDoctor?id=${row.original.id}`, locale as Locale)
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
                    handleDeleteClick(row.original)
                  }
                }
              }
            ]}
          />
        )
      },
      columnHelper.accessor('nombre', {
        header: 'DOCTOR',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Avatar
              src={row.original.foto}
              alt={row.original.nombre}
              sx={{ width: 40, height: 40 }}
            >
              {row.original.nombre?.charAt(0)}
            </Avatar>
            <Typography className='font-medium' color='text.primary'>
              {row.original.nombre || 'N/A'}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('categoriaNombre', {
        header: 'CATEGORÍA',
        cell: ({ row }) => (
          <Chip
            label={row.original.categoriaNombre || 'Sin categoría'}
            size="small"
            color="primary"
            variant="outlined"
          />
        )
      }),
      columnHelper.accessor('telefono', {
        header: 'TELÉFONO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.telefono || 'N/A'}
          </Typography>
        )
      }),
      columnHelper.accessor('email', {
        header: 'EMAIL',
        cell: ({ row }) => (
          <Typography
            className='font-medium'
            color='text.primary'
            sx={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {row.original.email || 'N/A'}
          </Typography>
        )
      }),
      columnHelper.accessor('activo', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Chip
            label={row.original.activo ? 'Activo' : 'Inactivo'}
            size="small"
            color={row.original.activo ? 'success' : 'default'}
          />
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as DoctorColumnType[],
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 7
      }
    },
    enableRowSelection: false,
    globalFilterFn: fuzzyFilter,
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
            Listado de Doctores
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
                placeholder='Buscar doctor'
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
              href='configuracion/AddDoctor'
            >
              Crear Doctor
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
                      <tr key={row.id}>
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

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        maxWidth='xs'
        fullWidth
      >
        {deleteError ? (
          <>
            <DialogTitle sx={{ color: 'error.main' }}>Error</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Ocurrió un error al eliminar el doctor. Por favor, intente nuevamente.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDeleteCancel} variant='contained'>
                Cerrar
              </Button>
            </DialogActions>
          </>
        ) : (
          <>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogContent>
              <DialogContentText>
                ¿Está seguro de que desea eliminar el doctor <strong>&quot;{doctorToDelete?.nombreDoctor || doctorToDelete?.nombre}&quot;</strong>? Esta acción no se puede deshacer.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDeleteCancel} color='secondary'>
                Cancelar
              </Button>
              <Button onClick={handleDeleteConfirm} variant='contained' color='error'>
                Eliminar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </div>
  )
}

export default TableDoctores
