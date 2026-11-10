'use client'

import { useState, useEffect, useMemo } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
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

import OptionMenu from '@core/components/option-menu'
import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import { GetDeliveryResumen } from '@/libs/ShoppingApi/OrdenesRequest'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import { CircularProgress } from '@mui/material'

import tableStyles from '@core/styles/table.module.css'

import DeliveryOrders from './DeliveryOrders'
import ReportPagination from './ReportPagination'
import type { DeliveryResumen, PagedResponse, ReporteCierreFilters } from '@/types/apps/Shopping/ReporteCierre'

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

type DeliveryRow = {
  id: number
  deliveryId: number
  delivery: string
  imageUrl?: string
  ordenesTotales: number
  completadas: number
  enCurso: number
  otras: number
}

type DeliveryRowWithAction = DeliveryRow & {
  action?: string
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

const columnHelper = createColumnHelper<DeliveryRowWithAction>()

const mapDeliveryRow = (item: DeliveryResumen): DeliveryRow => ({
  id: item.deliveryId,
  deliveryId: item.deliveryId,
  delivery: item.nombreDelivery,
  ordenesTotales: Number(item.ordenesTotales),
  completadas: Number(item.completadas),
  enCurso: Number(item.enCurso),
  otras: Number(item.otras)
})

const Delivery = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const isBranchLimited = Boolean(valor?.userSucursal && Number(valor.userSucursal) !== Number(valor.empresaId))
  const showSucursalFilter = !isBranchLimited

  const [data, setData] = useState<DeliveryRow[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryRow | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [total, setTotal] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [filterSucursal, setFilterSucursal] = useState<string>('0')
  const [sucursales, setSucursales] = useState<Array<{ empresaid: number | string; nombre: string }>>([])
  const [fechaYear, setFechaYear] = useState<string>('0')
  const [fechaMonth, setFechaMonth] = useState<string>('0')
  const [fechaDay, setFechaDay] = useState<string>('0')

  const availableDays = useMemo(() => {
    if (fechaMonth === '0') return []

    const year = fechaYear === '0' ? new Date().getFullYear() : Number(fechaYear)
    const daysInMonth = new Date(year, Number(fechaMonth), 0).getDate()

    return Array.from({ length: daysInMonth }, (_, index) => String(index + 1))
  }, [fechaMonth, fechaYear])

  useEffect(() => {
    if (!showSucursalFilter && filterSucursal !== '0') {
      setFilterSucursal('0')
    }

    GetSucursales({ rnc: valor.rnc, status: 'ACT' })
      .then((result: any[]) => {
        const formatted = result.map((s: any) => ({
          empresaid: s.empresaid ?? s.EmpresaID ?? s.id ?? s.SucursalID,
          nombre: s.nombre || s.Nombre
        }))

        setSucursales(formatted)
      })
      .catch(err => console.error('Error fetching sucursales:', err))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSucursalFilter, filterSucursal])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      try {
        const currentSucursalId = showSucursalFilter
          ? (filterSucursal !== '0' ? filterSucursal : undefined)
          : (isBranchLimited ? String(valor.userSucursal) : undefined)

        const params = {
          empresaid: valor.empresaId,
          pageNumber,
          pageSize,
          ...(globalFilter ? { nombre: globalFilter } : {}),
          ...(currentSucursalId ? { sucursalId: currentSucursalId } : {}),
          ...(fechaYear !== '0' ? { anio: fechaYear } : {}),
          ...(fechaMonth !== '0' ? { mes: fechaMonth } : {}),
          ...(fechaDay !== '0' ? { dia: fechaDay } : {})
        }

        const response = await GetDeliveryResumen(params) as PagedResponse<DeliveryResumen>

        setData(response.items.map(mapDeliveryRow))
        setTotal(response.total)
        setPageNumber(Math.max(1, Number(response.pageNumber) || 1))
        setPageSize(Math.min(1000, Math.max(1, Number(response.pageSize) || pageSize)))
      } catch (error) {
        console.error('Error fetching delivery resumen:', error)
        setData([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNumber, pageSize, globalFilter, filterSucursal, fechaYear, fechaMonth, fechaDay])

  const getAvatar = (params: Pick<DeliveryRow, 'imageUrl' | 'delivery'>) => {
    const { imageUrl } = params

    if (imageUrl) {
      return <CustomAvatar src={imageUrl} skin='light' size={34} />
    }

    return <CustomAvatar skin='light' size={34} />
  }

  const columns = useMemo<ColumnDef<DeliveryRowWithAction, any>[]>(
    () => [
      columnHelper.accessor('delivery', {
        header: 'DELIVERY',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {getAvatar({ imageUrl: row.original.imageUrl, delivery: row.original.delivery })}
            <Typography className='font-medium' color='text.primary'>
              {row.original.delivery}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('ordenesTotales', {
        header: 'ORDENES TOTALES',
        cell: ({ row }) => <Typography color='text.primary'>{row.original.ordenesTotales}</Typography>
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
      }),
      columnHelper.accessor('otras', {
        header: 'OTRAS',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.secondary'>
            {row.original.otras}
          </Typography>
        )
      }),
      columnHelper.accessor('action', {
        header: 'ACCIONES',
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OptionMenu
              iconButtonProps={{ size: 'medium' }}
              iconClassName='text-textSecondary'
              options={[
                {
                  text: 'Ver órdenes',
                  icon: 'tabler-list-details',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => setSelectedDelivery(row.original)
                  }
                },

                // {
                //   text: 'Perfil de repartidor',
                //   icon: 'tabler-user',
                //   menuItemProps: {
                //     className: 'flex items-center gap-2 text-textSecondary',
                //     onClick: () => console.log('Perfil de repartidor', row.original)
                //   }
                // }
              ]}
            />
          </div>
        ),
        enableSorting: false
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as DeliveryRow[],
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, pagination: { pageIndex: pageNumber - 1, pageSize } },
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: true,
    manualPagination: true,
    manualFiltering: true,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  if (selectedDelivery) {
    const currentSucursalId = showSucursalFilter
      ? (filterSucursal !== '0' ? filterSucursal : undefined)
      : (isBranchLimited ? String(valor.userSucursal) : undefined)

    return (
      <DeliveryOrders
        deliveryName={selectedDelivery.delivery}
        deliveryId={selectedDelivery.deliveryId}
        imageUrl={selectedDelivery.imageUrl}
        empresaId={Number(valor.empresaId)}
        sucursales={sucursales}
        filters={{
          ...(fechaYear !== '0' ? { anio: fechaYear } : {}),
          ...(fechaMonth !== '0' ? { mes: fechaMonth } : {}),
          ...(fechaDay !== '0' ? { dia: fechaDay } : {}),
          ...(currentSucursalId ? { sucursalId: currentSucursalId } : {})
        } satisfies ReporteCierreFilters}
        onBack={() => setSelectedDelivery(null)}
      />
    )
  }

  return (
    <Card>
      <CardContent className='flex justify-between flex-wrap items-start gap-4'>
        <div className='flex flex-col sm:flex-row max-sm:is-full items-start sm:items-center gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => {
              setGlobalFilter(String(value))
              setPageNumber(1)
              table.setPageIndex(0)
            }}
            placeholder='Search Order'
            className='max-sm:is-full sm:is-[250px]'
          />
          <Typography className='font-medium'>Fecha</Typography>
          <CustomTextField
            select
            value={fechaYear}
            onChange={e => {
              setFechaYear(e.target.value)
              setFechaDay('0')
              setPageNumber(1)
              table.setPageIndex(0)
            }}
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
            value={fechaMonth}
            onChange={e => {
              setFechaMonth(e.target.value)
              setFechaDay('0')
              setPageNumber(1)
              table.setPageIndex(0)
            }}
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
            value={fechaDay}
            onChange={e => {
              setFechaDay(e.target.value)
              setPageNumber(1)
              table.setPageIndex(0)
            }}
            disabled={fechaMonth === '0'}
            className='is-[90px]'
          >
            <MenuItem value='0'>Día</MenuItem>
            {availableDays.map(day => (
              <MenuItem key={day} value={day}>{day}</MenuItem>
            ))}
          </CustomTextField>
          {showSucursalFilter && (
            <CustomTextField
              select
              value={filterSucursal}
              onChange={e => {
                setFilterSucursal(e.target.value)
                setPageNumber(1)
                table.setPageIndex(0)
              }}
              className='is-[150px]'
            >
              <MenuItem value='0'>Todas las sucursales</MenuItem>
              {sucursales && sucursales.length > 0 ? (
                sucursales.map(s => (
                  <MenuItem key={s.empresaid} value={String(s.empresaid)}>
                    {s.nombre}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled value=''>Sin sucursales</MenuItem>
              )}
            </CustomTextField>
          )}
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

      <ReportPagination
        currentRows={data.length}
        total={total}
        pageNumber={pageNumber}
        pageSize={pageSize}
        onChange={setPageNumber}
      />
    </Card>
  )
}

export default Delivery
