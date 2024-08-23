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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { ClientesTableTypes } from '@/types/apps/CRM/ClientesTableTypes'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import { GetReferimientos } from '@/libs/ReferimientosAPi/ReferimientosRequest'

import { Button, Grid } from '@mui/material'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'
import OptionMenu from '@/@core/components/option-menu'
import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'
import DialogInformacionCliente from '@/components/CRM/Clientes/DialogInformacionCliente'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = ClientesTableTypes & {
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

const columnHelper = createColumnHelper<ProductsTypesWithAction>()

const TableClientes = () => {
  const params = useParams()
  const [rowSelection, setRowSelection] = useState({})

  const [globalFilter, setGlobalFilter] = useState('')

  //const valor = JSON.parse(localStorage.getItem('Values')!)

  const [data /* setData */] = useState<Array<ClientesTableTypes>>([])

  //const [updated, setUpdateTable] = useState(false)

  const [openGenerar, setOpenGenerar] = useState<boolean>(false)

  console.log(openGenerar)

  const [openNuevo, setOpenNuevo] = useState<boolean>(false)

  const [dataCustomer /* setDataCustomer */] = useState<CustomerType>()
  const [dialogType /* setDialogType */] = useState<number>(0)

  /* const updateTable = () => {
    setUpdateTable(updated => !updated)
  } */

  /*  useEffect(() => {
    GetReferimientos(valor.empresaId).then(response => {
      if (Array.isArray(response)) {
        setData(response)
      }
    })
  }, [updated]) */

  const handleClickOpen = (rowdata: any, type: number) => {
    if (type == 0) {
      setOpenNuevo(true)
    } else if (type == 1) {
      setOpenGenerar(true)
    } else if (type == 2) {
    }
  }

  const handleNuevoOpen = () => {
    setOpenNuevo(true)
  }

  const handleClose = () => {
    setOpenGenerar(false)
    setOpenNuevo(false)
  }

  const handleCloseUpdate = () => {
    setOpenGenerar(false)
    setOpenNuevo(false)
  }

  const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
    () => [
      columnHelper.accessor('acciones', {
        header: '',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: 'Modificar',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 0)
                    }
                  }
                },
                {
                  text: 'Detalles',
                  icon: 'tabler-external-link text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 1)
                    }
                  }
                },
                {
                  text: 'Eliminar',
                  icon: 'tabler-trash text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original, 2)
                    }
                  }
                }
              ]}
            />
          </div>
        ),
        enableSorting: false
      }),

      columnHelper.accessor('telefono', {
        header: 'telefono',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.telefono}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombreCliente', {
        header: 'Cliente',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Grid container>
                <Grid item xs={12}>
                  <Typography className='font-medium' color='text.primary'>
                    {row.original.nombreCliente}
                  </Typography>
                </Grid>
                <Grid item>
                  <Typography className='font-medium' color='text.secundary'>
                    {row.original.correoCliente}
                  </Typography>
                </Grid>
              </Grid>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('pais', {
        header: 'pais',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.pais}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('estado', {
        header: 'estado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estado}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('ciudad', {
        header: 'ciudad',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.ciudad}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tipo', {
        header: 'tipo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('plan', {
        header: 'plan',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.plan}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('apps', {
        header: 'apps',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.apps}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('verProductos', {
        header: 'ver Productos',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.verProductos}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombreVendedor', {
        header: 'Vendedor',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Grid container>
                <Grid item xs={12}>
                  <Typography className='font-medium' color='text.primary'>
                    {row.original.nombreVendedor}
                  </Typography>
                </Grid>
                <Grid item>
                  <Typography className='font-medium' color='text.secundary'>
                    {row.original.correoVendedor}
                  </Typography>
                </Grid>
              </Grid>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const d: ClientesTableTypes[] = [
    {
      telefono: '+1 234 567 890',
      nombreCliente: 'John Doe',
      correoCliente: 'john.doe@example.com',
      pais: 'Estados Unidos',
      estado: 'California',
      ciudad: 'Los Ángeles',
      tipo: 'Corporativo',
      tamaño: 'Grande',
      plan: 'Premium',
      apps: 'CRM, ERP',
      verProductos: '5 productos',
      nombreVendedor: 'Jane Smith',
      correoVendedor: 'jane.smith@example.com'
    }
  ]

  const table = useReactTable({
    data: d as ClientesTableTypes[],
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
    enableRowSelection: true, //enable row selection for all rows
    // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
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
    <div>
      {/* <DialogGenerarLink
        open={openGenerar}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        type={dialogType}
        data={dataCustomer}
      /> */}
      <DialogInformacionCliente
        open={openNuevo}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        type={dialogType}
        data={dataCustomer}
      />
      <Card>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder={TraduccionPages(params).Referimiento.ReferidosTabla.buscar}
                className='is-[250px]'
              />
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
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
            <Buttonexport data={data} />
            <Button variant='contained' color='primary' onClick={handleNuevoOpen}>
              <i className='tabler-plus text-[24px]'></i>Nuevo
            </Button>
            {/* <ButtonCrear
            buttonTitle={TraduccionPages(params).Referimiento.ReferidosTabla.nuevoReferido}
            Dialog={DialogNuevoReferido}
            updateTable={updateTable}
          /> */}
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
    </div>
  )
}

export default TableClientes
