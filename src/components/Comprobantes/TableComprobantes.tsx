'use client'

// React Imports
import React, { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { FacturaType } from '@/types/apps/Comprobantes/ComprobantesTypes'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { Button } from '@mui/material'
import DialogCreateFactura from './DialogCreateFactura'
import { GetAllFiltrosConsumos } from '@/libs/ComprobantesApi/VentasRequest'
import { GetAllComprobantes } from '@/libs/ComprobantesApi/ComprobantesRequest'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = FacturaType & {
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

function getMonthsList() {
  const months = [
    { id: 1, name: 'Enero' },
    { id: 2, name: 'Febrero' },
    { id: 3, name: 'Marzo' },
    { id: 4, name: 'Abril' },
    { id: 5, name: 'Mayo' },
    { id: 6, name: 'Junio' },
    { id: 7, name: 'Julio' },
    { id: 8, name: 'Agosto' },
    { id: 9, name: 'Septiembre' },
    { id: 10, name: 'Octubre' },
    { id: 11, name: 'Noviembre' },
    { id: 12, name: 'Diciembre' }
  ]

  const currentMonthIndex = new Date().getMonth()

  const monthsList = months.slice(currentMonthIndex).concat(months.slice(0, currentMonthIndex))

  return monthsList
}

function getYearsList() {
  const currentYear = new Date().getFullYear()

  const yearsList = []

  for (let i = 0; i < 5; i++) {
    yearsList.push(currentYear - i)
  }

  return yearsList
}

const monthsList = getMonthsList()

const yearsList = getYearsList()
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

type ComprobantesListTableProps = {
  handleAñoState: (state: string) => void
  handleMesState: (state: string) => void
}

const ComprobantesListTable = ({ handleAñoState, handleMesState }: ComprobantesListTableProps) => {
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [globalFilter, setGlobalFilter] = useState('')
  const [año, setAño] = useState<string>('')
  const [mes, setMes] = useState<string>('')
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [FiltroData, SetFiltroData] = useState([])

  const [data, setData] = useState<Array<FacturaType>>([])

  const params = {
    rnc: Values.rnc,
    clienteId: Values.clienteId,
    month: mes,
    year: año
  }

  useEffect(() => {
    handleAñoState(año)
  }, [año])

  useEffect(() => {
    handleMesState(mes)
  }, [mes])

  useEffect(() => {
    GetAllComprobantes(params).then(response => {
      if (Array.isArray(response)) {
        setData(response)
      }
    })
  }, [año, mes])

  // Hooks
  // const { lang: locale } = useParams()

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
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

      columnHelper.accessor('tipoFactura', {
        header: 'Tipo de Facturas',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tipoFactura}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('numero', {
        header: 'Numero',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.numero}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('fecha', {
        header: 'fecha',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha_vence', {
        header: 'Vence',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_vence}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('rnc', {
        header: 'Rnc',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.rnc_cliente}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre_cliente', {
        header: 'Nombre',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre_cliente}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('operario', {
        header: 'Operario',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.operario}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('terminal', {
        header: 'Terminal',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.terminal}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('producto', {
        header: 'Producto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.producto}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: 'Cantidad',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cantidad}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('monto', {
        header: 'Monto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.monto}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('impuesto', {
        header: 'Itbis',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.impuesto}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('propina', {
        header: '10%Ley',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.propina}
              </Typography>
            </div>
          </div>
        )
      }), columnHelper.accessor('estado', {
        header: 'Estado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estado}
              </Typography>
            </div>
          </div>
        )
      }), columnHelper.accessor('formapago', {
        header: 'Forma de Pago',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.formapago}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as FacturaType[],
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

  const [openCreate, setOpenCreate] = useState<boolean>(false)

  const OnclickHandler = async () => {
    const result = await GetAllFiltrosConsumos(Values.rnc)

    SetFiltroData(...[result])
    setOpenCreate(true)
  }

  const OncloseHandler = () => {
    setOpenCreate(false)
  }

  return (
    <Card>
      <Grid container spacing={6}>
        <Grid item xs={15} sm={6} md={4} lg={2}>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
            <Typography variant='h1' fontWeight='bold' className='font-medium' color='text.primary'>
              Comprobantes
            </Typography>
          </CardContent>
        </Grid>
      </Grid>
      <Grid container spacing={6} className='step-2'>
        <Grid item xs={15} sm={8} md={5} lg={3} style={{ marginLeft: '25px' }}>
          <CustomTextField
            select
            id='select-year'
            value={año}
            onChange={e => setAño(e.target.value)}
            className='is-[200px] '
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value=''>Año</MenuItem>
            {/* Itera sobre los años para generar opciones */}
            {yearsList.map((year, index) => (
              <MenuItem key={index} value={year}>
                {year}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
        <Grid item xs={15} sm={8} md={5} lg={3}>
          <CustomTextField
            select
            id='select-month'
            value={mes}
            onChange={e => setMes(e.target.value)}
            className='is-[250px]'
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value=''>Mes</MenuItem>
            {/* Itera sobre los meses para generar opciones */}
            {monthsList.map((month, index) => (
              <MenuItem key={index} value={month.id}>
                {month.name}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
      </Grid>

      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar'
              className='is-[250px] step-3'
            />
          </div>
        </div>
        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          <Typography className='hidden sm:block'>Show</Typography>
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
          <div className='step-4'>
            <Buttonexport data={data} />
          </div>
          <Button
            variant='contained'
            startIcon={<i className='tabler-plus' />}
            className='is-full sm:is-auto step-5'
            onClick={OnclickHandler}
          >
            Crear Factura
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
      <Grid>
        <DialogCreateFactura
          open={openCreate}
          onClose={OncloseHandler}
          Filtros={FiltroData != null ? FiltroData : []}
        />
      </Grid>
    </Card>
  )
}

export default ComprobantesListTable
