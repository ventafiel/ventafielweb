'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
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
//import type { Locale } from '@configs/i18n'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

// import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'
import type { RequestType } from '@/types/apps/Request'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import ButtonCrear from './ButtonCrear'
import EditDeleteDropdown from './EditDeleteDropdown'
import { GetRequest } from '@/libs/ContactosApi/ContactosRequestApi'
import { CircularProgress } from '@mui/material'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = RequestType & {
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

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSupport = ({
  handleUpdateCards,
  handleDeleteCards
}: {
  handleUpdateCards: () => void
  handleDeleteCards: () => void
}) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [mes, setMes] = useState<string>('Ultimo mes')
  const [estado, setEstado] = useState(0)

  const [rowSelection, setRowSelection] = useState({})

  const [updated, setUpdateTable] = useState(false)
  const [deleted, setDeleteTable] = useState(false)

  //const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode).data

  const updateTable = () => {
    setUpdateTable(updated => !updated)
    handleUpdateCards()
  }

  const deleteTable = () => {
    setDeleteTable(deleted => !deleted)
    handleDeleteCards()
  }

  const [data, setData] = useState([])

  useEffect(() => {
    GetRequest(valor.clientcode).then(response => {
      if (Array.isArray(response)) {
        const now = new Date()

        let startDate: Date | null = null

        switch (mes) {
          case 'Ultimo mes':
            startDate = new Date(now.setMonth(now.getMonth() - 1))
            break
          case 'Ultimos dos meses':
            startDate = new Date(now.setMonth(now.getMonth() - 2))
            break
          case 'Ultimos tres meses':
            startDate = new Date(now.setMonth(now.getMonth() - 3))
            break
          case 'Todos':
            startDate = null
            break
          default:
            startDate = null
        }

        const responseFiltradoEstado = response.filter(item => item.statuss === estado)

        console.log(responseFiltradoEstado)

        const responseFiltradoFecha: any = responseFiltradoEstado.filter(item => {
          const itemDate = new Date(item.fecha)

          return startDate ? itemDate >= startDate : true
        })

        console.log(responseFiltradoFecha)

        setData(responseFiltradoFecha)
      }
    })
  }, [updated, deleted, estado, mes])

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

  // Función para obtener la lista de 5 años con el año actual primero
  /* function getYearsList() {
    const currentYear = new Date().getFullYear() // Año actual

    // Crea una lista de 5 años, comenzando por el año actual
    const yearsList = []

    for (let i = 0; i < 5; i++) {
      yearsList.push(currentYear - i)
    }

    return yearsList
  } */

  // Hooks
  // const { lang: locale } = useParams()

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
      columnHelper.accessor('action', {
        header: 'Acciones',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div>
              <EditDeleteDropdown data={row.original} deleteTable={deleteTable} />
            </div>
          </div>
        )
      }),

      columnHelper.accessor('serviceRequestId', {
        header: 'N.Solicitud',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.serviceRequestId}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha', {
        header: 'Fecha Registro',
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

      columnHelper.accessor('createdBy', {
        header: 'Creado por',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.createdBy}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('serviceType', {
        header: 'Tipo',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.serviceType}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('product', {
        header: 'Producto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.product}
              </Typography>
            </div>
          </div>
        )
      }),

      /* columnHelper.accessor('reference', {
        header: 'Referencia',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.reference}
              </Typography>
            </div>
          </div>
        )
      }), */

      /* columnHelper.accessor('cantidad', {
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
      }), */
      /* columnHelper.accessor('Tecnico', {
        header: 'Tecnico Asignado',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.Tecnico}
              </Typography>
            </div>
          </div>
        )
      }), */

      columnHelper.accessor('statuss', {
        header: 'Status',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.statuss == 0
                  ? 'activo'
                  : row.original.statuss == 3
                    ? 'En progreso'
                    : row.original.statuss == 4
                      ? 'Cerrada'
                      : row.original.statuss == 5
                        ? 'Validada'
                        : row.original.statuss == 9
                          ? 'Cancelada'
                          : row.original.statuss == 14
                            ? 'Completada'
                            : ''}
              </Typography>
            </div>
          </div>
        )
      }),

      /*
      columnHelper.accessor('sla', {

        header: 'SLA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.sla}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('valoracionId', {
        header: 'Calificacion',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.valoracionId} - 5
              </Typography>
            </div>
          </div>
        )
      }), */
      columnHelper.accessor('comentary', {
        header: 'Descripcion',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.comentary}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    [data, mes, estado]
  )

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
          <CustomTextField
            select
            id='select-month'
            value={mes}
            onChange={e => setMes(e.target.value)}
            className='is-[200px]'
          >
            <MenuItem value='Ultimo mes'>Ultimo mes</MenuItem>
            <MenuItem value='Ultimo dos meses'>Ultimo dos meses</MenuItem>
            <MenuItem value='Ultimo tres meses'>Ultimo tres meses</MenuItem>
            <MenuItem value='Todos'>Todos</MenuItem>
          </CustomTextField>
          <CustomTextField
            select
            id='select-sucursal'
            value={estado}
            onChange={e => setEstado(parseInt(e.target.value))}
            className='is-[200px]'
          >
            <MenuItem value={0}>Nuevos</MenuItem>
            <MenuItem value={3}>En progreso</MenuItem>
            <MenuItem value={4}>Cerrada</MenuItem>
            <MenuItem value={5}>Validada</MenuItem>
            <MenuItem value={9}>Cancelada</MenuItem>
            <MenuItem value={14}>Completada</MenuItem>
          </CustomTextField>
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
          <ButtonCrear buttonTitle='Nueva Solicitud' updateTable={updateTable} />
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
                  <CircularProgress disableShrink />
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
