'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  Card,
  CardContent,
  Typography,
  MenuItem,
  CircularProgress,
  Grid,
  TablePagination,
  Checkbox,
  Button,
  Avatar
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import DialogCrearServicio from './DialogCrearServicio'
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
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { getServiciosByEmpresaId, deleteServicio, getCategoriasServicios } from '@/libs/Autorizaciones/AutorizacionesApi'

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

export type ServicioType = {
  id?: number
  nombre?: string
  tiempo?: string
  precio?: number
  descripcion?: string
  categoriaId?: number
  categoriaNombre?: string
  activo?: boolean
  foto?: string
}

type ServicioColumnType = ServicioType

const columnHelper = createColumnHelper<ServicioColumnType>()

const TableServicios = () => {
  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<ServicioType[]>([])
  const [loading, setLoading] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowsPerPage, setRowsPerPage] = useState(7)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editData, setEditData] = useState<any>(null)
  const [categorias, setCategorias] = useState<any[]>([])

  // Estados para filtros
  const [searchTerm, setSearchTerm] = useState('')

  // Cargar categorías primero
  useEffect(() => {
    loadCategorias()
  }, [])

  // Cargar datos de servicios
  useEffect(() => {
    loadServicios()
  }, [categorias])

  const loadCategorias = async () => {
    try {
      const response = await getCategoriasServicios()
      setCategorias(response || [])
    } catch (error) {
      console.error('Error al cargar categorías:', error)
    }
  }

  const loadServicios = async () => {
    setLoading(true)

    try {
      // Obtener empresaId del localStorage
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      if (!empresaId) {
        console.error('No se encontró empresaId')
        setData([])

        return
      }

      // Llamada al API para obtener servicios
      const response = await getServiciosByEmpresaId(empresaId)

      // Mapear los datos del API al formato esperado por la tabla
      const mappedData = (response || []).map((servicio: any) => {
        const categoria = categorias.find(cat => cat.id === servicio.categoriaServicioId)
        return {
          id: servicio.servicioAutorizacionesID,
          nombre: servicio.nombreServicio || '',
          tiempo: servicio.tiempoDisponible ? `${servicio.tiempoDisponible} Hora${servicio.tiempoDisponible > 1 ? 's' : ''}` : 'N/A',
          precio: servicio.precio || 0,
          descripcion: servicio.descripcionServicio || '',
          categoriaId: servicio.categoriaServicioId,
          categoriaNombre: categoria?.nombre || 'Sin categoría',
          activo: servicio.estatus === 'ACT' || servicio.estatus === true,
          foto: servicio.imagesUrl || '',
          // Datos originales para edición
          servicioAutorizacionesID: servicio.servicioAutorizacionesID,
          nombreServicio: servicio.nombreServicio,
          descripcionServicio: servicio.descripcionServicio,
          categoriaServicioId: servicio.categoriaServicioId,
          tiempoDisponible: servicio.tiempoDisponible,
          precio: servicio.precio,
          imagesUrl: servicio.imagesUrl,
          estatus: servicio.estatus
        }
      })

      setData(mappedData)
    } catch (error) {
      console.error('Error loading servicios:', error)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (servicio: any) => {
    setEditData({
      servicioAutorizacionesID: servicio.servicioAutorizacionesID,
      nombreServicio: servicio.nombreServicio,
      descripcionServicio: servicio.descripcionServicio,
      categoriaServicioId: servicio.categoriaServicioId,
      tiempoDisponible: servicio.tiempoDisponible,
      precio: servicio.precio,
      imagesUrl: servicio.imagesUrl,
      estatus: servicio.estatus
    })
    setDialogOpen(true)
  }

  const handleDelete = async (servicio: any) => {
    if (!servicio.servicioAutorizacionesID) return

    if (window.confirm(`¿Está seguro de que desea eliminar el servicio "${servicio.nombreServicio || servicio.nombre}"?`)) {
      setLoading(true)

      try {
        const result = await deleteServicio(servicio.servicioAutorizacionesID)

        if (result) {
          loadServicios()
        } else {
          alert('Error al eliminar el servicio')
        }
      } catch (error) {
        console.error('Error al eliminar servicio:', error)
        alert('Error al eliminar el servicio')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditData(null)
  }

  const columns = useMemo<ColumnDef<ServicioColumnType, any>[]>(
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
        header: 'Nombre',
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
        header: 'Categoría',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.categoriaNombre || 'Sin categoría'}
          </Typography>
        )
      }),
      columnHelper.accessor('tiempo', {
        header: 'Tiempo',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.tiempo || 'N/A'}
          </Typography>
        )
      }),
      columnHelper.accessor('precio', {
        header: 'Precio',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            ${row.original.precio || 0}
          </Typography>
        )
      }),
      columnHelper.accessor('descripcion', {
        header: 'Descripción',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.descripcion || 'Sin descripción'}
          </Typography>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as ServicioColumnType[],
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
  const [fecha_desde, setfecha_desde] = useState<Date>(new Date())
  const [fecha_hasta, setFecha_hasta] = useState<Date>(new Date())

  useEffect(() => {
    setTotal(data.length)
  }, [data])

  return (
    <div>
      <Card className='mt-5'>
        <CardContent>
          <Typography variant='h2' component='h2'>
            Lista de Servicios
          </Typography>
          {loading && (
            <div className="flex justify-center mt-4">
              <CircularProgress />
            </div>
          )}
        </CardContent>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <AppReactDatepicker
                placeholderText='Ingrese la fecha de Inicio'
                selected={fecha_desde}
                boxProps={{ className: 'is-full' }}
                id='fecha-inicio'
                onChange={(e) => setfecha_desde(e as Date)}
                customInput={<CustomTextField fullWidth label='Fecha de Inicio' />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <AppReactDatepicker
                placeholderText='Ingrese la fecha de Termino'
                selected={fecha_hasta}
                boxProps={{ className: 'is-full' }}
                id='fecha-fin'
                onChange={(e) => setFecha_hasta(e as Date)}
                customInput={<CustomTextField fullWidth label='Fecha de Termino' />}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <CustomTextField
                value={searchTerm}
                placeholder='Buscar servicio'
                fullWidth
                label='Buscar'
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setGlobalFilter(e.target.value)
                }}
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
              onClick={() => setDialogOpen(true)}
            >
              Crear Servicio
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

      <DialogCrearServicio
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSuccess={() => {
          loadServicios()
          handleCloseDialog()
        }}
        editData={editData}
      />
    </div>
  )
}

export default TableServicios
