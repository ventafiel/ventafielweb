'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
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

import {
  getAllCustomers,
  getAllCountries,
  getAllStates,
  getAllCities
} from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { TerminalsType } from '@/types/apps/Terminales'
import type { Locale } from '@configs/i18n'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = TerminalsType & {
  action?: string
}

interface Country {
  countryId: number
  country: string
  countryCode: string
}

interface Cities {
  cityId: number
  city: string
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

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSupport = () => {
  const [año, setAño] = useState<string>('')
  const [mes, setMes] = useState<string>('')
  const [sucursales, setSucursales] = useState<string>('')

  const fakeTerminalsData: TerminalsType[] = [
    {
      codigo: 1,
      nombre: 'Terminal 1',
      serial: 'ABC123',
      modelo: 'Modelo X',
      grupo: 'Grupo A',
      linea1: 'Línea 1.1',
      linea2: 'Línea 1.2',
      linea3: 'Línea 1.3',
      sorteo: 'Sorteo A',
      montopuntos: 1000,
      cantidadpuntos: 100,
      valorpuntos: 10
    },
    {
      codigo: 2,
      nombre: 'Terminal 2',
      serial: 'DEF456',
      modelo: 'Modelo Y',
      grupo: 'Grupo B',
      linea1: 'Línea 2.1',
      linea2: 'Línea 2.2',
      linea3: 'Línea 2.3',
      sorteo: 'Sorteo B',
      montopuntos: 2000,
      cantidadpuntos: 200,
      valorpuntos: 10
    },
    {
      codigo: 3,
      nombre: 'Terminal 3',
      serial: 'GHI789',
      modelo: 'Modelo Z',
      grupo: 'Grupo C',
      linea1: 'Línea 3.1',
      linea2: 'Línea 3.2',
      linea3: 'Línea 3.3',
      sorteo: 'Sorteo C',
      montopuntos: 1500,
      cantidadpuntos: 150,
      valorpuntos: 10
    },
    {
      codigo: 4,
      nombre: 'Terminal 4',
      serial: 'JKL012',
      modelo: 'Modelo X2',
      grupo: 'Grupo A',
      linea1: 'Línea 4.1',
      linea2: 'Línea 4.2',
      linea3: 'Línea 4.3',
      sorteo: 'Sorteo A2',
      montopuntos: 2500,
      cantidadpuntos: 250,
      valorpuntos: 10
    },
    {
      codigo: 5,
      nombre: 'Terminal 5',
      serial: 'MNO345',
      modelo: 'Modelo Y2',
      grupo: 'Grupo B',
      linea1: 'Línea 5.1',
      linea2: 'Línea 5.2',
      linea3: 'Línea 5.3',
      sorteo: 'Sorteo B2',
      montopuntos: 3000,
      cantidadpuntos: 300,
      valorpuntos: 10
    }
  ]

  const [rowSelection, setRowSelection] = useState({})

  const [data, setData] = useState(...[fakeTerminalsData])
  const [globalFilter, setGlobalFilter] = useState('')

  const handleClick = async () => {
    try {
      console.log('parmas')
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  function getMonthsList() {
    const months = [
      'Enero',
      'Febrero',
      'Marzo',
      'Abril',
      'Mayo',
      'Junio',
      'Julio',
      'Agosto',
      'Septiembre',
      'Octubre',
      'Noviembre',
      'Diciembre'
    ]

    const currentMonthIndex = new Date().getMonth() // Índice del mes actual (0 para enero, 11 para diciembre)

    // Mueve el mes actual al principio de la lista
    const monthsList = months.slice(currentMonthIndex).concat(months.slice(0, currentMonthIndex))

    return monthsList
  }

  // Función para obtener la lista de 5 años con el año actual primero
  function getYearsList() {
    const currentYear = new Date().getFullYear() // Año actual

    // Crea una lista de 5 años, comenzando por el año actual
    const yearsList = []

    for (let i = 0; i < 5; i++) {
      yearsList.push(currentYear - i)
    }

    return yearsList
  }

  const monthsList = getMonthsList()
  const yearsList = getYearsList()

  // Hooks
  const { lang: locale } = useParams()

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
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

      columnHelper.accessor('codigo', {
        header: 'CODIGO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.codigo}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('nombre', {
        header: 'NOMBRE',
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

      columnHelper.accessor('serial', {
        header: 'SERIAL',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.serial}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('modelo', {
        header: 'MODELO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.modelo}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('grupo', {
        header: 'GRUPO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.grupo}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('linea1', {
        header: 'Linea1',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.linea1}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('linea2', {
        header: 'linea2',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.linea2}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('linea3', {
        header: 'linea3',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.linea3}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('sorteo', {
        header: 'Sorteo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sorteo}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('montopuntos', {
        header: 'Monto Calcular Puntos',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.montopuntos}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cantidadpuntos', {
        header: 'Cantidad de Puntos',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cantidadpuntos}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('valorpuntos', {
        header: 'Valor de Puntos',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.valorpuntos}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as TerminalsType[],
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
    <Card>
      <Grid container spacing={6}>
        <Grid item xs={15} sm={6} md={4} lg={2}>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'></CardContent>
        </Grid>
      </Grid>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <Grid container spacing={8}>
          <Grid item xs={15} sm={8} md={5} lg={4}>
            <CustomTextField
              select
              id='select-year'
              value={año}
              onChange={e => setAño(e.target.value)}
              className='is-[350px]'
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
          <Grid item xs={15} sm={8} md={5} lg={4}>
            <CustomTextField
              select
              id='select-month'
              value={mes}
              onChange={e => setMes(e.target.value)}
              className='is-[350px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Mes</MenuItem>
              {/* Itera sobre los meses para generar opciones */}
              {monthsList.map((month, index) => (
                <MenuItem key={index} value={month}>
                  {month}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={15} sm={8} md={5} lg={4}>
            <CustomTextField
              select
              id='select-sucursal'
              value={sucursales}
              onChange={e => setSucursales(e.target.value)}
              className='is-[350px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Sucursales</MenuItem>
              {/* {yearsList.map((year, index) => (
                <MenuItem key={index} value={year}>
                  {year}
                </MenuItem>
              ))} */}
            </CustomTextField>
          </Grid>
          <Grid item xs={15} sm={8} md={10} lg={8}>
            <CustomTextField
              select
              id='select-sucursal'
              value={sucursales}
              onChange={e => setSucursales(e.target.value)}
              className='is-[1225px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Creador</MenuItem>
              {/* {yearsList.map((year, index) => (
                <MenuItem key={index} value={year}>
                  {year}
                </MenuItem>
              ))} */}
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
              onChange={e => table.setPageSize(Number(e.target.value))}
              className='is-[70px]'
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
            </CustomTextField>
          </div>
        </div>
        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder='Buscar'
            className='is-[250px]'
          />
          <Button startIcon={<i className='tabler-search' />} className='is-full sm:is-auto' onClick={handleClick}>
            Buscar
          </Button>
          <Buttonexport data={data} />
          <Button
            variant='contained'
            component={Link}
            startIcon={<i className='tabler-plus' />}
            href={getLocalizedUrl('apps/invoice/add', locale as Locale)}
            className='is-full sm:is-auto'
          >
            Nueva Solicitud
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
  )
}

export default TableSupport
