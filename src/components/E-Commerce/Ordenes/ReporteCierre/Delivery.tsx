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

import OptionMenu from '@core/components/option-menu'
import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import Buttonexport from '@/components/utils/Buttonexport'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import { GetDeliveryResumen } from '@/libs/ShoppingApi/OrdenesRequest'
import { CircularProgress } from '@mui/material'

import tableStyles from '@core/styles/table.module.css'

import DeliveryOrders from './DeliveryOrders'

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
  delivery: string
  imageUrl?: string
  ordenesHoy: number
  completadas: number
  enCurso: number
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

const mapDeliveryRow = (item: any, index: number): DeliveryRow => ({
  id: item.id ?? item.ID ?? item.deliveryId ?? item.usuarioId ?? index,
  delivery: item.nombreDelivery ?? item.delivery ?? item.nombre ?? item.Nombre ?? '',
  imageUrl: item.imageUrl ?? item.imagenUrl ?? item.imageurl ?? item.foto ?? undefined,
  ordenesHoy: Number(item.ordenesTotales ?? item.ordenesHoy ?? item.OrdenesHoy ?? 0),
  completadas: Number(item.completadas ?? item.Completadas ?? 0),
  enCurso: Number(item.enCurso ?? item.EnCurso ?? 0)
})

const Delivery = () => {
  const [data, setData] = useState<DeliveryRow[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryRow | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [total, setTotal] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)

  useEffect(() => {
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const fetchData = async () => {
      setLoading(true)

      try {
        const params = {
          empresaid: valor.empresaId,
          pageNumber,
          pageSize,
          ...(globalFilter ? { nombre: globalFilter } : {})
        }

        const response: any = await GetDeliveryResumen(params)
        const items = Array.isArray(response) ? response : response?.data ?? response?.items ?? []
        const totalCount = Array.isArray(response) ? items.length : response?.total ?? items.length

        setData(items.map(mapDeliveryRow))
        setTotal(totalCount)
      } catch (error) {
        console.error('Error fetching delivery resumen:', error)
        setData([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [pageNumber, pageSize, globalFilter])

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
      columnHelper.accessor('ordenesHoy', {
        header: 'ORDENES HOY',
        cell: ({ row }) => <Typography color='text.primary'>{row.original.ordenesHoy}</Typography>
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
                {
                  text: 'Perfil de repartidor',
                  icon: 'tabler-user',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: () => console.log('Perfil de repartidor', row.original)
                  }
                }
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
    state: { rowSelection },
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
    return (
      <DeliveryOrders
        deliveryName={selectedDelivery.delivery}
        imageUrl={selectedDelivery.imageUrl}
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
            onChange={value => setGlobalFilter(String(value))}
            placeholder='Search Order'
            className='max-sm:is-full sm:is-[250px]'
          />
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

export default Delivery
