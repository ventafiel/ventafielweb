'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// import Checkbox from '@mui/material/Checkbox'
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

import TablePaginationComponent from '@components/TablePaginationComponent'

import CustomTextField from '@core/components/mui/TextField'

import type { RequestType } from '@/types/apps/Request'

// Style Imports

import tableStyles from '@core/styles/table.module.css'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { SalesType } from '@/types/apps/GiftCard/Ventas'
import { Grid } from '@mui/material'
import { GetAllTrans } from '@/libs/GiftCardApi/SalesRequest'
import { format } from 'date-fns'
import Buttonexport from '../utils/Buttonexport'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = SalesType & {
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

const TableVentas = () => {
  const params = useParams()

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [anio, setAño] = useState<string>('0')
  const [mes, setMes] = useState<string>('0')

  const [rowSelection, setRowSelection] = useState({})

  const [data, setData] = useState([])

  const param = {
    empresaid: valor.empresaId,
    month: mes,
    year: anio
  }

  useEffect(() => {
    GetAllTrans(param).then(response => {
      setData(response)
    })
  }, [anio, mes])

  const [globalFilter, setGlobalFilter] = useState('')

  const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
    () => [
      // {
      //   id: 'select',
      //   header: ({ table }) => (
      //     <Checkbox
      //       {...{
      //         checked: table.getIsAllRowsSelected(),
      //         indeterminate: table.getIsSomeRowsSelected(),
      //         onChange: table.getToggleAllRowsSelectedHandler()
      //       }}
      //     />
      //   ),
      //   cell: ({ row }) => (
      //     <Checkbox
      //       {...{
      //         checked: row.getIsSelected(),
      //         disabled: !row.getCanSelect(),
      //         indeterminate: row.getIsSomeSelected(),
      //         onChange: row.getToggleSelectedHandler()
      //       }}
      //     />
      //   )
      // },

      columnHelper.accessor('id', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas['#Trans'],
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.id}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha_creacion', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Fecha,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.fecha_creacion ? format(new Date(row.original.fecha_creacion), 'dd/MM/yyyy') : ''}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('monto', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Monto,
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

      columnHelper.accessor('cliente', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cliente}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('tarjetaid', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.TarjetaID,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tarjetaid}
              </Typography>
            </div>
          </div>
        )
      }),

      // columnHelper.accessor('estatus', {
      //   header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Estado,
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.estatus}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),

      columnHelper.accessor('pais', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Pais,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.pais}
              </Typography>
            </div>
          </div>
        )
      })

      // columnHelper.accessor('monto_ultimo_consumo', {
      //   header: 'MONTO ULTIMO CONSUMO',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.monto_ultimo_consumo}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // })
    ],
    []
  )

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
              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_VENTAS_GIFTCARD}>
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

export default TableVentas
