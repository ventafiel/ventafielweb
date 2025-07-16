'use client'

// React Imports
import { useState, useEffect } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

import TablePagination from '@mui/material/TablePagination'

import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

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

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

// import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
import type { RequestType } from '@/types/apps/Request'

// Style Imports

import tableStyles from '@core/styles/table.module.css'

// import { Typography } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { GetAllCardsBalance } from '@/libs/GiftCardApi/BalanceRequest'
import Buttonexport from '../utils/Buttonexport'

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
  const rowValue = row.getValue(columnId)

  // Si la columna es tarjetaid, hacer una búsqueda por inicio de secuencia
  if (columnId === 'tarjetaid' && typeof rowValue === 'string' && typeof value === 'string') {
    const matches = rowValue.toLowerCase().startsWith(value.toLowerCase())

    const rankingInfo: RankingInfo = {

      rankedValue: matches ? rowValue : '',
      rank: matches ? 1 : 0,
      passed: matches,
      accessorIndex: 0,
      accessorThreshold: 0
    }

    addMeta({ itemRank: rankingInfo })

    return matches
  }

  // Para otras columnas, mantener el comportamiento del fuzzy search
  const itemRank = rankItem(rowValue, value)

  addMeta({ itemRank })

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

const TableComponent = ({ Data, columns }: { Data?: any; columns: any }) => {
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)
  const [anio, setAño] = useState<string>('0')
  const [mes, setMes] = useState<string>('0')

  const [rowSelection, setRowSelection] = useState({})

  const [data, setValue] = useState([])

  // use

  useEffect(() => {
    if (Data) {
      if (Data && typeof Data === 'object') {
        setValue(...[Data])
      }
    } else {
      GetAllCardsBalance({ empresaId, mes, anio }).then(result => {
        if (result && typeof result === 'object') {
          setValue(result)
        }
      })
    }
  }, [Data, anio, empresaId, mes])

  const [globalFilter, setGlobalFilter] = useState('')

  // if (true) {
  //   setData(fakeTerminalsData)
  // }

  function getMonthsList() {
    return [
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
    ];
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
          <Grid container spacing={4} className='step-9'>
            <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
              <div className='flex flex-col gap-2'>
                <DebouncedInput
                  value={globalFilter ?? ''}
                  onChange={value => setGlobalFilter(String(value))}
                  placeholder={TraduccionPages(useParams()).Giftcard.GiftCardMenu.Funciones.Buscar}
                  className='is-[250px]'
                />
              </div>
              <div className='flex flex-col gap-2'>
                <CustomTextField
                  select
                  id='select-year'
                  value={anio}
                  onChange={e => setAño(e.target.value)}
                  className='is-[200px]'
                  SelectProps={{ displayEmpty: true }}
                >
                  <MenuItem value='0'>{TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Año}</MenuItem>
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
                <MenuItem value='0'>{TraduccionPages(useParams()).Giftcard.GiftCardMenu.Labels.Mes}</MenuItem>
                {/* Itera sobre los meses para generar opciones */}
                {monthsList.map((month, index) => (
                  <MenuItem key={index} value={month.id}>
                    {month.name}
                  </MenuItem>
                ))}
              </CustomTextField>
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_BALANCE_GIFTCARD}>
                <Buttonexport data={data} />
              </AccionPermisoWrapper>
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
