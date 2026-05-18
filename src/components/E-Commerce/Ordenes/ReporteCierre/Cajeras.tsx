'use client'

import { useState, useEffect, useMemo } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'

import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import Buttonexport from '@/components/utils/Buttonexport'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import { GetCajeraResumen } from '@/libs/ShoppingApi/OrdenesRequest'
import { CircularProgress } from '@mui/material'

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
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

type CajeraRow = {
  id: number
  cajera: string
  imageUrl?: string
  completadas: number
  enCurso: number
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

const columnHelper = createColumnHelper<CajeraRow>()

const buildDate = (year: string, month: string, day: string): string | undefined => {
  if (year === '0' || month === '0' || day === '0') return undefined

  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

const Cajeras = () => {
  const [data, setData] = useState<CajeraRow[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [total, setTotal] = useState<number>(0)
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)

  // Filtro "Desde"
  const today = new Date()
  const [desdeYear, setDesdeYear] = useState<string>('0')
  const [desdeMonth, setDesdeMonth] = useState<string>('0')
  const [desdeDay, setDesdeDay] = useState<string>('0')

  // Filtro "Hasta"
  const [hastaYear, setHastaYear] = useState<string>(String(today.getFullYear()))
  const [hastaMonth, setHastaMonth] = useState<string>(String(today.getMonth() + 1))
  const [hastaDay, setHastaDay] = useState<string>(String(today.getDate()))

  const getDaysInMonth = (month: number, year: number) => new Date(year, month, 0).getDate()

  const getValidDays = (month: string, year: string) => {
    if (!month || month === '0' || !year || year === '0') return []
    const daysInMonth = getDaysInMonth(parseInt(month), parseInt(year))

    return Array.from({ length: daysInMonth }, (_, i) => String(i + 1))
  }

  useEffect(() => {
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const fetchData = async () => {
      setLoading(true)

      try {
        const fechaDesde = buildDate(desdeYear, desdeMonth, desdeDay)
        const fechaHasta = buildDate(hastaYear, hastaMonth, hastaDay)

        const params = {
          empresaId: valor.empresaId,
          pageNumber,
          pageSize,
          ...(globalFilter ? { nombre: globalFilter } : {}),
          ...(fechaDesde ? { fechaDesde } : {}),
          ...(fechaHasta ? { fechaHasta } : {})
        }

        const response: any = await GetCajeraResumen(params)
        const items = Array.isArray(response) ? response : response?.data ?? response?.items ?? []
        const totalCount = Array.isArray(response) ? items.length : response?.total ?? items.length

        setData(
          items.map((item: any, index: number): CajeraRow => ({
            id: item.id ?? index,
            cajera: item.NombreCajera ?? item.nombreCajera ?? '',
            imageUrl: item.FotoCajera ?? item.imageUrl ?? undefined,
            completadas: Number(item.Completadas ?? item.completadas ?? 0),
            enCurso: Number(item.EnCurso ?? item.enCurso ?? 0)
          }))
        )
        setTotal(totalCount)
      } catch (error) {
        console.error('Error fetching cajeras resumen:', error)
        setData([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [pageNumber, pageSize, globalFilter, desdeYear, desdeMonth, desdeDay, hastaYear, hastaMonth, hastaDay])

  const getAvatar = (params: Pick<CajeraRow, 'imageUrl' | 'cajera'>) => {
    const { imageUrl } = params

    if (imageUrl) {
      return <CustomAvatar src={imageUrl} skin='light' size={34} />
    }

    return <CustomAvatar skin='light' size={34} />
  }

  const columns = useMemo<ColumnDef<CajeraRow, any>[]>(
    () => [
      columnHelper.accessor('cajera', {
        header: 'CAJERA',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {getAvatar({ imageUrl: row.original.imageUrl, cajera: row.original.cajera })}
            <Typography className='font-medium' color='text.primary'>
              {row.original.cajera}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('completadas', {
        header: 'COMPLETADAS',
        cell: ({ row }) => (
          <Typography className='font-medium' color='success.main'>
            {row.original.completadas}
          </Typography>
        )
      }),
      columnHelper.accessor('enCurso', {
        header: 'EN CURSO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='warning.main'>
            {row.original.enCurso}
          </Typography>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as CajeraRow[],
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, globalFilter },
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: true,
    manualPagination: true,
    manualFiltering: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  return (
    <Card>
      <CardContent className='flex justify-between flex-wrap items-start gap-4'>
        <div className='flex flex-col sm:flex-row max-sm:is-full items-start sm:items-center gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder='Search Order'
            className='max-sm:is-full sm:is-[250px]'
          />
          <Typography className='font-medium'>Desde</Typography>
          <CustomTextField
            select
            value={desdeYear}
            onChange={e => setDesdeYear(e.target.value)}
            className='is-[100px]'
          >
            <MenuItem value='0'>Año</MenuItem>
            {Array.from({ length: 10 }, (_, i) => {
              const y = new Date().getFullYear() - i

              return <MenuItem key={y} value={String(y)}>{y}</MenuItem>
            })}
          </CustomTextField>
          <CustomTextField
            select
            value={desdeMonth}
            onChange={e => setDesdeMonth(e.target.value)}
            className='is-[110px]'
          >
            <MenuItem value='0'>Mes</MenuItem>
            <MenuItem value='1'>Enero</MenuItem>
            <MenuItem value='2'>Febrero</MenuItem>
            <MenuItem value='3'>Marzo</MenuItem>
            <MenuItem value='4'>Abril</MenuItem>
            <MenuItem value='5'>Mayo</MenuItem>
            <MenuItem value='6'>Junio</MenuItem>
            <MenuItem value='7'>Julio</MenuItem>
            <MenuItem value='8'>Agosto</MenuItem>
            <MenuItem value='9'>Septiembre</MenuItem>
            <MenuItem value='10'>Octubre</MenuItem>
            <MenuItem value='11'>Noviembre</MenuItem>
            <MenuItem value='12'>Diciembre</MenuItem>
          </CustomTextField>
          <CustomTextField
            select
            value={desdeDay}
            onChange={e => setDesdeDay(e.target.value)}
            className='is-[90px]'
            disabled={desdeMonth === '0' || desdeYear === '0'}
          >
            <MenuItem value='0'>Día</MenuItem>
            {getValidDays(desdeMonth, desdeYear).map(d => (
              <MenuItem key={d} value={d}>{d}</MenuItem>
            ))}
          </CustomTextField>

          <Typography className='font-medium'>Hasta</Typography>
          <CustomTextField
            select
            value={hastaYear}
            onChange={e => setHastaYear(e.target.value)}
            className='is-[100px]'
          >
            <MenuItem value='0'>Año</MenuItem>
            {Array.from({ length: 10 }, (_, i) => {
              const y = new Date().getFullYear() - i

              return <MenuItem key={y} value={String(y)}>{y}</MenuItem>
            })}
          </CustomTextField>
          <CustomTextField
            select
            value={hastaMonth}
            onChange={e => setHastaMonth(e.target.value)}
            className='is-[110px]'
          >
            <MenuItem value='0'>Mes</MenuItem>
            <MenuItem value='1'>Enero</MenuItem>
            <MenuItem value='2'>Febrero</MenuItem>
            <MenuItem value='3'>Marzo</MenuItem>
            <MenuItem value='4'>Abril</MenuItem>
            <MenuItem value='5'>Mayo</MenuItem>
            <MenuItem value='6'>Junio</MenuItem>
            <MenuItem value='7'>Julio</MenuItem>
            <MenuItem value='8'>Agosto</MenuItem>
            <MenuItem value='9'>Septiembre</MenuItem>
            <MenuItem value='10'>Octubre</MenuItem>
            <MenuItem value='11'>Noviembre</MenuItem>
            <MenuItem value='12'>Diciembre</MenuItem>
          </CustomTextField>
          <CustomTextField
            select
            value={hastaDay}
            onChange={e => setHastaDay(e.target.value)}
            className='is-[90px]'
            disabled={hastaMonth === '0' || hastaYear === '0'}
          >
            <MenuItem value='0'>Día</MenuItem>
            {getValidDays(hastaMonth, hastaYear).map(d => (
              <MenuItem key={d} value={d}>{d}</MenuItem>
            ))}
          </CustomTextField>
        </div>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <Typography className='hidden sm:block'>Show</Typography>
            <CustomTextField
              select
              value={pageSize}
              onChange={e => {
                setPageSize(Number(e.target.value))
                setPageNumber(1)
                table.setPageSize(Number(e.target.value))
              }}
              className='is-[70px]'
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
            </CustomTextField>
          </div>
          <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ORDENES}>
            <Buttonexport data={data} />
          </AccionPermisoWrapper>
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
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          {loading ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  <CircularProgress />
                </td>
              </tr>
            </tbody>
          ) : table.getFilteredRowModel().rows.length === 0 ? (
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
                .map(row => (
                  <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          )}
        </table>
      </div>

      <TablePagination
        component={() => (
          <TablePaginationComponentv2
            table={table}
            total={total}
            onChange={value => setPageNumber(Number(value))}
            selectedPage={pageNumber}
          />
        )}
        count={total}
        rowsPerPage={pageSize}
        page={pageNumber - 1}
        onPageChange={(_, page) => {
          setPageNumber(page + 1)
          table.setPageIndex(page)
        }}
        onRowsPerPageChange={e => {
          setPageSize(Number(e.target.value))
          setPageNumber(1)
          table.setPageSize(Number(e.target.value))
        }}
      />
    </Card>
  )
}

export default Cajeras
