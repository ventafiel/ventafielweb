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
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'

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
import type { VentasType, FiltroType } from '@/types/apps/Comprobantes/Ventas'

// import type { VentasType, FiltroType } from '@/types/apps/Comprobantes/Ventas'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

import { GetAllConsumos } from '@/libs/ComprobantesApi/VentasRequest'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import TextField from '@mui/material/TextField'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type ProductsTypesWithAction = VentasType & {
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

const TableComprobantesVentas = ({ ProductosData, FiltroData }: { ProductosData: any; FiltroData: FiltroType }) => {
  const ValoresFiltro: FiltroType = {
    productos: [{ nombre: '' }],
    getOperarios: [{ usuario: '' }],
    getTerminales: [
      {
        terminal: ''
      }
    ],
    getClientes: [{ nombre: '' }],
    tiposFacturas: { tipos: [{ nombre: '' }] },
    sucursales: [
      {
        rnc: '',
        nombre: ''
      }
    ]
  }

  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState(...[ProductosData])
  const [dataFiltro, setDataFiltro] = useState(...[FiltroData])
  const [globalFilter, setGlobalFilter] = useState('')
  const [dateDesde, setdateDesde] = useState<Date | null | undefined>(null)
  const [dateHasta, setdateHasta] = useState<Date | null | undefined>(null)

  const handleClick = async () => {
    try {
      const FechaDesde = dateDesde?.getFullYear() + '-' + (dateDesde?.getMonth() + 1) + '-' + dateDesde?.getDate()
      const FechaHasta = dateHasta?.getFullYear() + '-' + (dateHasta?.getMonth() + 1) + '-' + dateHasta?.getDate()
      const operario = String(ValoresFiltro.getOperarios.map(x => x.usuario)) || ''
      const terminal = String(ValoresFiltro.getTerminales.map(x => x.terminal)) || ''
      const producto = String(ValoresFiltro.productos.map(x => x.nombre)) || ''
      const tipofactura = String(ValoresFiltro.tiposFacturas.tipos.map(x => x.tipo)) || ''
      const nombre_cliente = String(ValoresFiltro.getClientes.map(x => x.nombre)) || ''

      const params = {
        rnc: String(ValoresFiltro.sucursales.map(x => x.rnc)) || valor.rnc,
        fechaDesde: FechaDesde,
        fechaHasta: FechaHasta,
        operario: String(ValoresFiltro.getOperarios.map(x => x.usuario)),
        terminal: String(ValoresFiltro.getTerminales.map(x => x.terminal)),
        producto: String(ValoresFiltro.productos.map(x => x.nombre)),
        tipofactura: String(ValoresFiltro.tiposFacturas.tipos.map(x => x.nombre)),
        nombre_cliente: String(ValoresFiltro.getClientes.map(x => x.nombre))
      }

      console.log(params)

      const result = await GetAllConsumos(params)

      setData(result)
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const columns = useMemo<ColumnDef<ProductsTypesWithAction, any>[]>(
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
        header: 'Descripcion',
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
      columnHelper.accessor('cantidad', {
        header: 'Cantidad de Facturas',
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

      columnHelper.accessor('producto', {
        header: 'Cantidad de Productos',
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
      columnHelper.accessor('impuesto', {
        header: 'Total de Impuestos',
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

      //   columnHelper.accessor('impuesto', {
      //     header: 'Unidad de Medida',
      //     cell: ({ row }) => (
      //       <div className='flex items-center gap-3'>
      //         <div className='flex flex-col'>
      //           <Typography className='font-medium' color='text.primary'>
      //             0
      //           </Typography>
      //         </div>
      //       </div>
      //     )
      //   }),
      columnHelper.accessor('total', {
        header: 'Total General',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.total}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as VentasType[],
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

  useEffect(() => {
    const filteredData = ProductosData

    setData(filteredData)
  }, [ProductosData, setData])

  useEffect(() => {
    setDataFiltro(FiltroData)
  }, [FiltroData, setDataFiltro])

  return (
    <Card>
      <Grid container spacing={6}>
        <Grid item xs={15} sm={6} md={4} lg={4}>
          <h1>Reporte de Consumos</h1>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
            <div className='flex items-center justify-between gap-4'>
              <div className='flex items-center gap-3'>
                <AppReactDatepicker
                  boxProps={{ className: 'is-full' }}
                  selected={dateDesde}
                  className='min-is-[300px]'
                  dateFormat={'yyyy-MM-dd'}
                  onChange={(date: Date) => setdateDesde(date)}
                  customInput={<TextField label='Fecha Desde' />}
                />
              </div>
              <div className='flex items-center gap-2'>
                <AppReactDatepicker
                  boxProps={{ className: 'is-full' }}
                  selected={dateHasta}
                  className='min-is-[300px]'
                  dateFormat={'yyyy-MM-dd'}
                  onChange={(date: Date) => setdateHasta(date)}
                  customInput={<TextField label='Fecha Hasta' />}
                />
              </div>
              <div className='flex items-center gap-2'>
                <TextField
                  select
                  label='Surucales'
                  variant='outlined'
                  className='min-is-[300px]'
                  onChange={e => {
                    ValoresFiltro.sucursales[0].rnc = ''
                    ValoresFiltro.sucursales[0].rnc = e.target.value
                  }}
                >
                  {dataFiltro?.sucursales.map(x => (
                    <MenuItem key={x.rnc} value={x.rnc}>
                      {x.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
              <div className='flex items-center gap-2'>
                <TextField
                  select
                  label='Terminales'
                  variant='outlined'
                  className='min-is-[300px]'
                  onChange={e => {
                    ValoresFiltro.getTerminales[0].terminal = ''
                    ValoresFiltro.getTerminales[0].terminal = e.target.value
                  }}
                >
                  {dataFiltro?.getTerminales.map(x => (
                    <MenuItem key={x.terminal} value={x.terminal}>
                      {x.terminal}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
            </div>
            <div></div>
          </CardContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
            <div className='flex items-center justify-between gap-4'>
              <div className='flex items-center gap-2'>
                <TextField
                  select
                  label='Productos'
                  variant='outlined'
                  className='min-is-[300px]'
                  onChange={e => {
                    ValoresFiltro.productos[0].nombre = ''
                    ValoresFiltro.productos[0].nombre = e.target.value
                  }}
                >
                  {dataFiltro?.productos.map(x => (
                    <MenuItem key={x.nombre} value={x.nombre}>
                      {x.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
              <div className='flex items-center gap-2'>
                <TextField
                  select
                  label='Operarios'
                  variant='outlined'
                  className='min-is-[300px]'
                  onChange={e => {
                    ValoresFiltro.getOperarios[0].usuario = ''
                    ValoresFiltro.getOperarios[0].usuario = e.target.value
                  }}
                >
                  {dataFiltro?.getOperarios.map(x => (
                    <MenuItem key={x.usuario} value={x.usuario}>
                      {x.usuario}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
              <div className='flex items-center gap-2'>
                <TextField
                  select
                  label='Clientes'
                  variant='outlined'
                  className='min-is-[300px]'
                  onChange={e => {
                    ValoresFiltro.getClientes[0].nombre = ''
                    ValoresFiltro.getClientes[0].nombre = e.target.value
                  }}
                >
                  {dataFiltro?.getClientes.map(x => (
                    <MenuItem key={x.nombre} value={x.nombre}>
                      {x.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
              <div className='flex items-center gap-2'>
                <TextField
                  select
                  label='Tipos de Facturas'
                  variant='outlined'
                  className='min-is-[300px]'
                  onChange={e => {
                    ValoresFiltro.tiposFacturas.tipos[0].tipo = 0
                    ValoresFiltro.tiposFacturas.tipos[0].tipo = Number(e.target.value)
                  }}
                >
                  {dataFiltro?.tiposFacturas.tipos.map(x => (
                    <MenuItem key={x.tipo} value={x.tipo}>
                      {x.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
            </div>
            <div></div>
          </CardContent>
        </Grid>
      </Grid>

      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar'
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
          <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={handleClick}>
            Buscar
          </Button>
          <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={handleClick}>
            Buscar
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
  )
}

export default TableComprobantesVentas
