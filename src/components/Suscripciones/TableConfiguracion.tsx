'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'

// Third-party Imports
import classnames from 'classnames'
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
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'



// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'


// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'


import type { ConfiguracionType } from '@/types/apps/Suscripciones/SuscripcionesType'
import { Button, Chip, IconButton } from '@mui/material'
import OptionMenu from '@/@core/components/option-menu'
import DialogCrearSubs from './DialogCrearSubs'

import { ActivarSuscripcion, EliminarSuscripcion, InactivarSuscripcion, ReporteSuscripciones } from '@/libs/Suscripciones/SuscripcionesRequestApi'
import { useAtom } from 'jotai'
import { updateTable } from '../Tutorial/atom'
import DialogEditarSubs from './DialogEditarSubs copy'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = ConfiguracionType & {
  action?: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
  return itemRank.passed
}

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  // States
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
}


// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const TableConfiguracion = () => {
  const param = useParams()
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<Array<ConfiguracionType>>([])
  const [dataEdit, setDataEdit] = useState<ConfiguracionType>()
  const [filterData, setFilterData] = useState<Array<ConfiguracionType>>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [open, setOpen] = useState<boolean>(false)
  const [editOpen, setEditOpen] = useState<boolean>(false)
  const [estado, setEstado] = useState<string>('TODOS')
  const [update, setUpdate] = useAtom(updateTable)

  useEffect(() => {
    ReporteSuscripciones(valor.empresaId).then(response => {
      setData(response)
    })
  }, [update])


  const handleClickOpen = (row: any, type: number) => {
    if (type == 0) {

      setDataEdit(row)
      setEditOpen(true)

    } else if (type == 1) {

      const params = {
        suscripcionid: row.id,
        empresaid: row.empresaid
      }

      EliminarSuscripcion(params).then(() => {
        setUpdate(prev => !prev)
      })

    }
  }

  const handleClose = () => {
    setOpen(false)
    setEditOpen(false)
  }

  useEffect(() => {
    if (estado == 'TODOS') {

      setFilterData(data)

    } else if (estado == 'ACT') {

      const filteredData = data.filter(item => item.status === 'ACT' || item.status === 'act');

      setFilterData(filteredData)
    } else if (estado == 'INA') {

      const filteredData = data.filter(item => item.status === 'INA' || item.status === 'ina');

      setFilterData(filteredData)
    }
  }, [estado, data])


  const handleChangeStatus = (currentStatus: string, suscripcionid: number, empresaid: number) => {
    const params = {
      suscripcionid: suscripcionid,
      empresaid: empresaid
    }

    if (currentStatus === 'act' || currentStatus === 'ACT') {

      InactivarSuscripcion(params).then(() => {
        setUpdate(prev => !prev)
      })

    } else {

      ActivarSuscripcion(params).then(() => {
        setUpdate(prev => !prev)
      })
    }
  }

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: '',
        cell: ({ row }) => (
          <div className='flex justify-start'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: TraduccionPages(param).Suscripciones.ConfiguracionPage.editar,
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 0)
                    }
                  }
                },
                {
                  text: TraduccionPages(param).Suscripciones.ConfiguracionPage.eliminar,
                  icon: 'tabler-trash text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1)
                    }
                  }
                }
              ]}
            />
            <div className='flex justify-start ml-2'>
              <IconButton color='secondary' onClick={() => { handleChangeStatus(row.original.status, row.original.id, row.original.empresaid) }}>
                {row.original.status == 'ACT' || row.original.status == 'act' ? (
                  <i className='tabler-eye text-[23px]'></i>
                ) : (<i className='tabler-eye-off text-[23px]'></i>)}
              </IconButton>

            </div>
          </div>
        ),
        enableSorting: false
      }),
      columnHelper.accessor('nombre', {
        header: TraduccionPages(param).Suscripciones.ConfiguracionPage.nombre,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tipopago', {
        header: TraduccionPages(param).Suscripciones.ConfiguracionPage.tipo_de_pago,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipopago === "Uni" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.unico :
                  row.original.tipopago === "Dia" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.diario :
                    row.original.tipopago === "Wek" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.semanal :
                      row.original.tipopago === "Qui" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.quincenal :
                        row.original.tipopago === "Men" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.mensual :
                          row.original.tipopago === "Tri" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.trimestral :
                            row.original.tipopago === "Sem" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.semanal :
                              row.original.tipopago === "Anu" ? TraduccionPages(param).Suscripciones.ConfiguracionPage.Modal.tipo_de_pago.Anual :
                                ""}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('status', {
        header: TraduccionPages(param).Suscripciones.ConfiguracionPage.estado,
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.status == 'ACT' || row.original.status == 'act' ? (
              <Chip label={`${TraduccionPages(param).Suscripciones.TablaClientes.activo}`} color='success' size='small' variant='tonal' />
            ) : (
              <Chip label={`${TraduccionPages(param).Suscripciones.TablaClientes.inactivo}`} color='error' size='small' variant='tonal' />
            )}
          </Typography>
        )
      }),
      columnHelper.accessor('descripcion', {
        header: TraduccionPages(param).Suscripciones.ConfiguracionPage.descripcion,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.descripcion}
              </Typography>
            </div>
          </div>
        )
      })

    ],
    []
  )

  const table = useReactTable({
    data: filterData as ConfiguracionType[],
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



  return (
    <>
      <DialogCrearSubs open={open} onClose={handleClose} />
      <DialogEditarSubs open={editOpen} onClose={handleClose} editData={dataEdit} />
      <Card>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="h4" className='pl-[25px] pt-[25px]'>
              {TraduccionPages(param).Suscripciones.ConfiguracionPage.lista_de_suscripciones}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <CardContent className="flex justify-start items-center pl-[25px]">
              <CustomTextField
                select
                value={estado}
                className="w-[300px]"
                onChange={(e) => setEstado(e.target.value)}
              >
                <MenuItem value="TODOS">{TraduccionPages(param).Suscripciones.ConfiguracionPage.todos}</MenuItem>
                <MenuItem value="ACT">{TraduccionPages(param).Suscripciones.ConfiguracionPage.activos}</MenuItem>
                <MenuItem value="INA">{TraduccionPages(param).Suscripciones.ConfiguracionPage.inactivos}</MenuItem>
              </CustomTextField>
            </CardContent>
          </Grid>
        </Grid>
        <CardContent className='flex justify-between flex-col md:items-center md:flex-row gap-4'>
          <div className='flex items-start'>
            <CustomTextField
              select
              value={table.getState().pagination.pageSize}
              onChange={e => table.setPageSize(Number(e.target.value))}
              className='is-[70px]'
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
            </CustomTextField>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-end sm:items-center gap-4 justify-end w-full'>

            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(param).Suscripciones.ConfiguracionPage.buscar}
              className='is-[250px]'
            />


            <Button

              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={() => setOpen(true)}
            >
              {TraduccionPages(param).Suscripciones.ConfiguracionPage.btnCrear}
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
                    No data available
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
          component={() => <TablePaginationComponent table={table} />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </>
  )
}

export default TableConfiguracion
