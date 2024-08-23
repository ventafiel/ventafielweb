'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardContent from '@mui/material/CardContent'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles'
import Chip from '@mui/material/Chip'
import { getLocalizedUrl } from '@/utils/i18n'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import OptionMenu from '@core/components/option-menu'
import { useParams } from 'next/navigation'
import { getInitials } from '@/utils/getInitials'

import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import CustomAvatar from '@core/components/mui/Avatar'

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

import tableStyles from '@core/styles/table.module.css'
import type { OrdenType } from '@/types/apps/Shopping/Ordenes'
import { Link } from '@mui/material'
import type { Locale } from '@/configs/i18n'
import { TraduccionPages } from '@/utils/TraduccionPages'
import Buttonexport from '@/components/utils/Buttonexport'
import { GetOrders } from '@/libs/ShoppingApi/OrdenesRequest'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type PremioInstaTypeWithAction = OrdenType & {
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

type Props = {
  params: any
}

// Column Definitions
const columnHelper = createColumnHelper<PremioInstaTypeWithAction>()

const Ordenes = ({ params }: Props) => {
  const { lang: locale } = useParams()
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  const tableData: OrdenType[] = [
    {
      ordenId: 1,
      date: '2021-10-01',
      avatar: 'https://t3.ftcdn.net/jpg/02/43/12/34/360_F_243123463_zTooub557xEWABDLk0jJklDyLSGl2jrr.jpg',
      customer: 'Juan Perez',
      payment: 'Efectivo',
      status: 'Entregado',
      metodo: 'Recoger'
    }
  ]

  useEffect(() => {
    console.log('Esta es la empresaId', empresaId)
    GetOrders({ empresaid: empresaId }).then(result => {
      console.log('Esta es la data del usuario', result)
      setData(result)
    })
  }, [])

  const dataCard = [
    {
      title: '56',
      subtitle: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.PagosPendientes,
      icon: 'tabler-calendar-time'
    },
    {
      title: '12,689',
      subtitle: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Completados,
      icon: 'tabler-checks'
    },
    {
      title: '124',
      subtitle: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Reembolsados,
      icon: 'tabler-wallet'
    },
    {
      title: '32',
      subtitle: TraduccionPages(useParams()).Compras.ComprasSubMenu.Labels.Fallido,
      icon: 'tabler-alert-octagon'
    }
  ]

  const isBelowMdScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'))
  const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(tableData)

  const [globalFilter, setGlobalFilter] = useState('')

  const columns = useMemo<ColumnDef<PremioInstaTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('ordenId', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Orden,
        cell: ({ row }) => (
          <Link
            href={getLocalizedUrl(`Shopping/Ordenes/OrdensDetails?orden=${row.original.ordenId}`, locale as Locale)}
          >
            <Typography color='blueviolet'>#{row.original.ordenId}</Typography>
          </Link>
        )
      }),
      columnHelper.accessor('date', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Fecha,
        cell: ({ row }) => <Typography>{row.original.date}</Typography>
      }),
      columnHelper.accessor('customer', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {getAvatar({ avatar: row.original.avatar, customer: row.original.customer })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.customer}
              </Typography>
            </div>
          </div>
        )

        // <Typography>{row.original.customer}</Typography>
      }),
      columnHelper.accessor('payment', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Pago,
        cell: ({ row }) => <Typography>{row.original.payment}</Typography>
      }),
      columnHelper.accessor('status', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Estado,
        cell: ({ row }) => {
          return <Chip label={row.original.status} color='success' size='small' variant='tonal' />

          // <Typography color='text.primary'>{row.original.status}</Typography>
        }
      }),
      columnHelper.accessor('metodo', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Metodo,
        cell: ({ row }) => <Typography>{row.original.metodo}</Typography>
      }),
      columnHelper.accessor('action', {
        header: TraduccionPages(params).Compras.ComprasSubMenu.Tablas.Accion,
        cell: () => (
          <div className='flex items-center'>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: TraduccionPages(params).Compras.ComprasSubMenu.Funciones.Modificar,
                  icon: 'tabler-download text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary'
                  }
                },
                {
                  text: TraduccionPages(params).Compras.ComprasSubMenu.Funciones.Eliminar,
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary'
                  }
                }
              ]}
            />
          </div>
        ),
        enableSorting: false
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: data as OrdenType[],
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

  const getAvatar = (params: Pick<OrdenType, 'avatar' | 'customer'>) => {
    const { avatar, customer } = params

    if (avatar) {
      return <CustomAvatar src={avatar} skin='light' size={34} />
    } else {
      return (
        <CustomAvatar skin='light' size={34}>
          {getInitials(customer as string)}
        </CustomAvatar>
      )
    }
  }

  return (
    <>
      <Card>
        <CardContent>
          <Grid container spacing={6}>
            {dataCard.map((item, index) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                key={index}
                className={classnames({
                  '[&:nth-of-type(odd)>div]:pie-6 [&:nth-of-type(odd)>div]:border-ie':
                    isBelowMdScreen && !isBelowSmScreen,
                  '[&:not(:last-child)>div]:pie-6 [&:not(:last-child)>div]:border-ie': !isBelowMdScreen
                })}
              >
                <div className='flex justify-between items-center'>
                  <div className='flex flex-col'>
                    <Typography variant='h4'>{item.title}</Typography>
                    <Typography>{item.subtitle}</Typography>
                  </div>
                  <Avatar variant='rounded' className='is-[42px] bs-[42px]'>
                    <i className={classnames(item.icon, 'text-[26px]')}></i>
                  </Avatar>
                </div>
                {isBelowMdScreen && !isBelowSmScreen && index < data.length - 2 && (
                  <Divider
                    className={classnames('mbs-6', {
                      'mie-6': index % 2 === 0
                    })}
                  />
                )}
                {isBelowSmScreen && index < data.length - 1 && <Divider className='mbs-6' />}
              </Grid>
            ))}
          </Grid>
        </CardContent>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder={TraduccionPages(params).Compras.ComprasSubMenu.Funciones.Buscar}
            className='is-full sm:is-auto'
          />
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

            <Buttonexport data={data} />
          </div>
        </div>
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
                    No se encontro ningun registro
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
        />
      </Card>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default Ordenes
