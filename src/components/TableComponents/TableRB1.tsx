'use client'

// React Imports
import { useState, useEffect } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

import TablePagination from '@mui/material/TablePagination'

import type { TextFieldProps } from '@mui/material/TextField'

// Third-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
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
import type { FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// import {
//   getAllCustomers,
//   getAllCountries,
//   getAllStates,
//   getAllCities
// } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { Locale } from '@configs/i18n'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

// import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'
import type { RequestType } from '@/types/apps/Request'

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

const TableComponent = ({ Data, columns }: { Data: any, columns: any }) => {
  const [año, setAño] = useState<string>('')
  const [mes, setMes] = useState<string>('')
  const [sucursales, setSucursales] = useState<string>('')

  const [rowSelection, setRowSelection] = useState({})

  const [data, setValue] = useState([])

  useEffect(() => {
    if (data && typeof data === 'object') {
      setValue(...[Data])
    }
  }, [Data])

  const [globalFilter, setGlobalFilter] = useState('')

  // if (true) {
  //   setData(fakeTerminalsData)
  // }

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


  const table = useReactTable({
    data: data as RequestType[],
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

        <Grid container spacing={4}>
        <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
            <div className='flex flex-col gap-2'>
            <DebouncedInput
                value={globalFilter ?? ''}
                onChange={value => setGlobalFilter(String(value))}
                placeholder='Buscar'
                className='is-[250px]'
            />
            </div>
            <div className='flex flex-col gap-2'>
                <CustomTextField
                select
                id='select-year'
                value={año}
                onChange={e => setAño(e.target.value)}
                className='is-[200px]'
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
            </div>
                <CustomTextField
                select
                id='select-month'
                value={mes}
                onChange={e => setMes(e.target.value)}
                className='is-[200px]'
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
                </div>
            </Grid>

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

export default TableComponent
