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
  Button
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import DialogCrearAseguradora from './DialogCrearAseguradora'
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
import { getAseguradorasByEmpresaId, deleteAseguradora, updateAseguradora } from '@/libs/Autorizaciones/AutorizacionesApi'

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

export type AseguradoraType = {
  aseguradoraID?: number
  nombreComercial?: string
  razonSocial?: string
  rnc?: string
  correoElectronicoSoporte?: string
  sitioWebPortal?: string
  telefonoGeneral?: string
  telefonoAutorizaciones?: string
  empresaID?: number
  estatus?: string
  fechaCreacion?: string
  fechaModificacion?: string
}

type AseguradoraColumnType = AseguradoraType

const columnHelper = createColumnHelper<AseguradoraColumnType>()

const TableAseguradoras = () => {
  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState<AseguradoraType[]>([])
  const [loading, setLoading] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editData, setEditData] = useState<any>(null)

  // Estados para filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('TODOS')

  // Cargar datos de aseguradoras
  useEffect(() => {
    loadAseguradoras()
  }, [])

  const loadAseguradoras = async () => {
    setLoading(true)

    try {
      // Obtener empresaId del localStorage
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      if (!empresaId) {
        setData([])

        return
      }

      // Llamada al API para obtener aseguradoras
      const response = await getAseguradorasByEmpresaId(empresaId)

      setData(response || [])
    } catch (error) {
      setData([])
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (aseguradora: any) => {
    setEditData({
      aseguradoraID: aseguradora.aseguradoraID,
      nombreComercial: aseguradora.nombreComercial,
      razonSocial: aseguradora.razonSocial,
      rnc: aseguradora.rnc,
      correoElectronicoSoporte: aseguradora.correoElectronicoSoporte,
      sitioWebPortal: aseguradora.sitioWebPortal,
      telefonoGeneral: aseguradora.telefonoGeneral,
      telefonoAutorizaciones: aseguradora.telefonoAutorizaciones,
      empresaID: aseguradora.empresaID,
      estatus: aseguradora.estatus
    })
    setDialogOpen(true)
  }

  const handleDelete = async (aseguradora: any) => {
    if (!aseguradora.aseguradoraID) return

    if (window.confirm(`¿Está seguro de que desea eliminar la aseguradora "${aseguradora.nombreComercial || aseguradora.nombreComercial}"?`)) {
      setLoading(true)

      try {
        const result = await deleteAseguradora(aseguradora.aseguradoraID)

        if (result) {
          loadAseguradoras()
        } else {
          alert('Error al eliminar la aseguradora')
        }
      } catch (error) {
        alert('Error al eliminar la aseguradora')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleToggleStatus = async (aseguradora: any) => {
    if (!aseguradora.aseguradoraID) return

    const values = localStorage.getItem('Values')
    const empresaId = values ? JSON.parse(values).empresaId : 0

    if (!empresaId) {
      alert('Error: No se encontró el ID de la empresa')
      return
    }

    const nuevoEstado = aseguradora.estatus === 'ACT' ? 'INA' : 'ACT'
    const accion = nuevoEstado === 'ACT' ? 'activar' : 'desactivar'

    if (window.confirm(`¿Está seguro de que desea ${accion} la aseguradora "${aseguradora.nombreComercial}"?`)) {
      setLoading(true)

      try {
        const aseguradoraData = {
          nombreComercial: aseguradora.nombreComercial,
          razonSocial: aseguradora.razonSocial,
          rnc: aseguradora.rnc || '',
          correoElectronicoSoporte: aseguradora.correoElectronicoSoporte || '',
          sitioWebPortal: aseguradora.sitioWebPortal || '',
          telefonoGeneral: aseguradora.telefonoGeneral || '',
          telefonoAutorizaciones: aseguradora.telefonoAutorizaciones || '',
          empresaID: empresaId,
          estatus: nuevoEstado
        }

        const result = await updateAseguradora(aseguradora.aseguradoraID, aseguradoraData)

        if (result) {
          loadAseguradoras()
        } else {
          alert(`Error al ${accion} la aseguradora`)
        }
      } catch (error) {
        alert(`Error al ${accion} la aseguradora`)
      } finally {
        setLoading(false)
      }
    }
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditData(null)
  }

  // Filtrar datos según los filtros aplicados
  const filteredData = useMemo(() => {
    let filtered = data

    if (filtroEstado && filtroEstado !== 'TODOS') {
      filtered = filtered.filter(item => item.estatus === filtroEstado)
    }

    return filtered
  }, [data, filtroEstado])

  const columns = useMemo<ColumnDef<AseguradoraColumnType, any>[]>(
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
        cell: ({ row }) => {
          const isActivo = row.original.estatus === 'ACT'
          
          return (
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
                  text: isActivo ? 'Desactivar' : 'Activar',
                  icon: isActivo ? 'tabler-toggle-left text-[22px]' : 'tabler-toggle-right text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: (e: React.MouseEvent) => {
                      e.preventDefault()
                      e.stopPropagation()
                      handleToggleStatus(row.original)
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
        }
      },
      columnHelper.accessor('nombreComercial', {
        header: 'NOMBRE',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.nombreComercial || 'N/A'}
          </Typography>
        )
      }),
      columnHelper.accessor('rnc', {
        header: 'RNC',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.rnc || 'N/A'}
          </Typography>
        )
      }),
      columnHelper.accessor('telefonoGeneral', {
        header: 'TIPO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.telefonoGeneral || 'N/A'}
          </Typography>
        )
      }),
      columnHelper.accessor('telefonoAutorizaciones', {
        header: 'TELÉFONO DE AUTORIZACIONES',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.telefonoAutorizaciones || 'N/A'}
          </Typography>
        )
      }),
      columnHelper.accessor('estatus', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Typography 
            className='font-medium' 
            color={row.original.estatus === 'ACT' ? 'success.main' : 'error.main'}
          >
            {row.original.estatus === 'ACT' ? 'Activo' : 'Inactivo'}
          </Typography>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: filteredData as AseguradoraColumnType[],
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
    setTotal(filteredData.length)
  }, [filteredData])

  return (
    <div>
      <Card className='mt-5'>
        <CardContent>
          <Typography variant='h2' component='h2'>
            Lista de Aseguradoras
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
              <CustomTextField
                select
                fullWidth
                label='Select Status'
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <MenuItem value='TODOS'>Todos</MenuItem>
                <MenuItem value='ACT'>Activo</MenuItem>
                <MenuItem value='INA'>Inactivo</MenuItem>
              </CustomTextField>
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
            <CustomTextField
              value={searchTerm}
              placeholder='Search User'
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setGlobalFilter(e.target.value)
              }}
              className='is-[200px]'
            />
            <Buttonexport data={filteredData} />
            <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={() => setDialogOpen(true)}
            >
              Crear
            </Button>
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
                    ) : filteredData.length === 0 ? (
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

      <DialogCrearAseguradora
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSuccess={() => {
          loadAseguradoras()
          handleCloseDialog()
        }}
        editData={editData}
      />
    </div>
  )
}

export default TableAseguradoras

