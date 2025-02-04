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

// import type { ThemeColor } from '@core/types'
//import type { Locale } from '@configs/i18n'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

// import { UserData } from '@views/Login'

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'
import type { RecargasType } from '@/types/apps/LineaDeCredito/RecargasType'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { GetRequest } from '@/libs/ContactosApi/ContactosRequestApi'
import { CircularProgress, Grid } from '@mui/material'
import LineAreaYearlySalesChart from './Cards/LineAreaYearlySalesChartLinea'
import { GetCreditLineRechargeCards } from '@/libs/CreditcLine/CreditLineCards'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = RecargasType & {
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

/* const DebouncedInput = ({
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
} */

const columnHelper = createColumnHelper<TerminalsTypeWithAction>()

const TableSupport = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [mes, setMes] = useState<string>('Ultimo mes')
  const [estado, setEstado] = useState(0)

  const [rowSelection, setRowSelection] = useState({})

  interface week {
    diaSemana: number,
    monto: number
  }

  const [data, setData] = useState([])

  interface day {
    hora: number;
    monto: number;
  }

  interface month {
    dia: number;
    monto: number;
  }

  interface year {
    mes: number;
    monto: number;
  }

  interface week {
    diaSemana: number;
    monto: number;
  }


  const [recargasHoy, setRecargasHoy] = useState<day[]>([{ hora: 0, monto: 0.0 }]);
  const [recargasMes, setRecargasMes] = useState<month[]>([{ dia: 0, monto: 0.0 }]);
  const [totalRecargas, setTotalRecargas] = useState<year[]>([{ mes: 0, monto: 0.0 }]);
  const [recargaSemana, setRecargaSemana] = useState<week[]>([{ diaSemana: 0, monto: 0.0 }]);

  const _getCreditLineRechargeCards = async () => {
    try {
      const res = await GetCreditLineRechargeCards({ empresaid: valor.empresaId });

      setRecargasHoy(res.recargasHoy || [{ hora: 0, monto: 0.0 }]);
      setRecargasMes(res.recargasMes || [{ dia: 0, monto: 0.0 }]);
      setTotalRecargas(res.totalRecargas || [{ mes: 0, monto: 0.0 }]);
      setRecargaSemana(res.recargaSemana || [{ diaSemana: 0, monto: 0.0 }]);
    } catch (error) {
      console.error("Error al obtener datos de recargas:", error);
    }
  }


  useEffect(() => {
    _getCreditLineRechargeCards();
  }, []);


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
  }, [])

  const [globalFilter, setGlobalFilter] = useState('')

  // if (true) {
  //   setData(fakeTerminalsData)
  // }

  /* const handleClick = async () => {
    try {
      console.log('parmas')
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  } */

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

      columnHelper.accessor('numero', {
        header: 'numero',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.numero}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cliente', {
        header: 'cliente',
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

      columnHelper.accessor('monto', {
        header: 'monto',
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
      columnHelper.accessor('usuario', {
        header: 'usuario',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.usuario}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('concepto', {
        header: 'concepto',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.concepto}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    [data, mes, estado]
  )

  const table = useReactTable({
    data: data as RecargasType[],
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

  const dataCards = [
    {
      title: 'Total de Recargas',
      subheader: 'año actual',
      total: totalRecargas.reduce((acc, item) => acc + item.monto, 0),
      series: [{ data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }]
    },
    {
      title: 'Recargas del Mes',
      subheader: 'año actual',
      total: recargasMes.reduce((acc, item) => acc + item.monto, 0),
      series: [{ data: [12, 0, 10, 0, 0] }]
    },
    {
      title: 'Recargas de la Semana',
      subheader: 'año actual',
      total: recargaSemana.reduce((acc, item) => acc + item.monto, 0),
      series: [{ data: [12, 0, 10, 0, 0] }]
    },
    {
      title: 'Recargas de Hoy',
      subheader: 'año actual',
      total: recargasHoy.reduce((acc, item) => acc + item.monto, 0),
      series: [{ data: [12, 0, 10, 0, 0] }]
    }
  ]

  return (
    <div>
      <Grid container spacing={4} className='mb-4'>
        {dataCards.map((item, i) => (
          <Grid key={i} item xs={3}>
            <LineAreaYearlySalesChart
              title={item.title}
              subheader={item.subheader}
              Total={Number(item.total)}
              Porcertanje={10}
              series={item.series}
              height='250px'
              width='330px'
            />
          </Grid>
        ))}
      </Grid>
      <Card>
        <CardContent>
          <Typography variant='h2' component='h2'>
            Recargas
          </Typography>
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
              <CustomTextField
                select
                id='select-month'
                value={mes}
                onChange={e => setMes(e.target.value)}
                className='is-[200px]'
              >
                <MenuItem value='Ultimo mes'>Año</MenuItem>
              </CustomTextField>
              <CustomTextField
                select
                id='select-sucursal'
                value={estado}
                onChange={e => setEstado(parseInt(e.target.value))}
                className='is-[200px]'
              >
                <MenuItem value={0}>Mes</MenuItem>
              </CustomTextField>
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Button variant='contained'>Aplicar</Button>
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
          component={() => <TablePaginationComponentv2 table={table} total={20} selectedPage={1} onChange={() => { }} />}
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

export default TableSupport
