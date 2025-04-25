'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// // Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Chip from '@mui/material/Chip'

// import IconButton from '@mui/material/IconButton'

// import { styled } from '@mui/material/styles'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'

// import Grid from '@mui/material/Grid'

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

// Type Imports
// import type { ThemeColor } from '@core/types'
// import type { UsersType } from '@/types/apps/userTypes'

// import type { Locale } from '@configs/i18n'

// Component Imports
//import TableFilters from './TableFilters'
//import AddUserDrawer from './AddUserDrawer'
// import OptionMenu from '@core/components/option-menu'

import CustomTextField from '@core/components/mui/TextField'

// import CustomAvatar from '@core/components/mui/Avatar'

// // Util Imports
// import { getInitials } from '@/utils/getInitials'

// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

// import { filtersTicketsMain } from '@/components/Tickets/TicketsMainTable/TicketsMainFilters/filtersTicketsMain'
// import fil
import { Alert, CardContent, CircularProgress } from '@mui/material'
import FiltersTicketsMain from './TicketsMainFilters/filtersTicketsMain'

// import CircularProgress from '@mui/material/CircularProgress'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import { useAtom } from 'jotai'
import { paginationTickets } from './TicketsMainFilters/atom'
import { ActivarOrden, AnularOrden, GetTicketsCount, InactivarOrden } from '@/libs/Tickets/TicketsMain'
import type { TicketsParamsSchema } from '@/app/[lang]/(dashboard)/Tickets/page'
import OptionMenu from '@/@core/components/option-menu'

// import CardsGanadoresSorteo from './cardsGanadoresSorteo'
// import FiltersGanadoresSorteo from './filtersGamdoresSorteo'
// import Table from '@mui/material/Table'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

// type UsersTypeWithAction = any & {
//   action?: string
// }

// type UserRoleType = {
//   [key: string]: { icon: string; color: string }
// }

// type UserStatusType = {
//   [key: string]: ThemeColor
// }

// Styled Components
// const Icon = styled('i')({})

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



// Vars
// const userRoleObj: UserRoleType = {
//   admin: { icon: 'tabler-crown', color: 'error' },
//   author: { icon: 'tabler-device-desktop', color: 'warning' },
//   editor: { icon: 'tabler-edit', color: 'info' },
//   maintainer: { icon: 'tabler-chart-pie', color: 'success' },
//   subscriber: { icon: 'tabler-user', color: 'primary' }
// }

// const userStatusObj: UserStatusType = {
//   active: 'success',
//   pending: 'warning',
//   inactive: 'secondary'
// }

//const tableData = [{}]

// Column Definitions
type Tickets = {
  ticketid?: string
  clienteid?: number
  empresaid?: number
  secuencia?: number
  densecuencia?: number
  factura?: string
  valor?: number
  clienteNombre?: string
  sucursalConsumo?: string
  consumo_fecha?: string
  consumo_usuario?: string
  consumo_producto?: string
  consumo_cantidad?: number
  fecha_emision?: string
  estado?: string
  ordenid?: number
  ncf?: string
  terminal?: string
  fecha_vence?: string
  fechaCancelado?: string
  ordencapturada?: string
  referencia?: string
  cedula?: string
  consumidor_fisico?: string
}



const columnHelper = createColumnHelper<Tickets>()

const TicketsMainTable = ({
  tableData,
  FiltersCall,
  DatosFiltros,
  ticketsParams
}: {
  tableData: any[]
  FiltersCall?: any
  DatosFiltros: () => void
  ticketsParams?: TicketsParamsSchema
}) => {
  const params = useParams()

  // // States

  // const [addUserOpen, setAddUserOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')
  const [total, setTotal] = useState(0)
  const [pagination, setPagination] = useAtom(paginationTickets)
  const values = JSON.parse(localStorage.getItem('Values')!)
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  const getTotal = async () => {
    const res = await GetTicketsCount({ ...ticketsParams, page: pagination.page, rows: pagination.rows })

    setTotal(res[0])
  }

  // Hooks
  // const { lang: locale } = useParams()
  useEffect(() => {
    setData(...[tableData])

  }, [tableData])

  const Activar = async (id: number) => {

    await ActivarOrden({
      ordenid: id,
      usuario: values.usuarioid,
      empresaid: values.empresaId
    }).then((res) => {
      if (String(res).includes('correctamente')) {
        setAlert({
          message: res,
          severity: 'success'
        })
        DatosFiltros()
      } else {
        setAlert({
          message: res,
          severity: 'error'
        })
      }

    }).catch((error) => {
      setAlert({
        message: 'Ha ocurrido un error',
        severity: 'error'
      });
      console.error(error);
    })
  }

  const Anular = async (id: number) => {

    await AnularOrden({
      ordenid: id,
      usuario: values.usuarioid,
      empresaid: values.empresaId
    }).then((res) => {
      if (String(res).includes('correctamente')) {
        setAlert({
          message: res,
          severity: 'success'
        })

        DatosFiltros()
      } else {
        setAlert({
          message: res,
          severity: 'error'
        })
      }

    }).catch((error) => {
      setAlert({
        message: 'Ha ocurrido un error',
        severity: 'error'
      });
      console.error(error);
    })
  }

  const Inactivar = async (id: number) => {

    await InactivarOrden({
      empresaid: values.empresaId,
      ordenid: id,
      usuario: values.usuarioid
    }).then((res) => {
      if (String(res).includes('correctamente')) {
        setAlert({
          message: res,
          severity: 'success'
        })

        DatosFiltros()

      } else {
        setAlert({
          message: res,
          severity: 'error'
        })
      }

    }).catch((error) => {
      setAlert({
        message: 'Ha ocurrido un error',
        severity: 'error'
      });
      console.error(error);
    })
  }


  useEffect(() => {
    if (data?.length > 0) {
      getTotal()
      setPagination((prev) => ({ ...prev, loading: false }))
    }
  }, [data])

  const columns = useMemo<ColumnDef<Tickets, any>[]>(
    () => [
      {
        id: 'select',
        cell: ({ row }) => (
          <OptionMenu
            iconClassName='text-[22px] text-textSecondary'
            options={[
              {
                text: ' Activar',
                icon: 'tabler-calendar text-[22px]',
                linkProps: {
                  className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                },
                menuItemProps: {
                  disabled: false,
                  onClick: () => {
                    Activar(Number(row.original.ordenid))
                  }

                }
              },
              {
                text: ' Inactivar ',
                icon: 'tabler-calendar text-[22px]',
                linkProps: {
                  className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                },
                menuItemProps: {
                  disabled: false,
                  onClick: () => {
                    Inactivar(Number(row.original.ordenid))
                  }

                }
              },
              {
                text: ' Anular ',
                icon: 'tabler-calendar text-[22px]',
                linkProps: {
                  className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                },
                menuItemProps: {
                  disabled: false,
                  onClick: () => {
                    Anular(Number(row.original.ordenid))
                  }

                }
              }
            ]}
          />
        )
      },
      columnHelper.accessor('ticketid', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.numero,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.ticketid}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('secuencia', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.secuencia,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {`${row.original.secuencia}`}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('valor', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.valor,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.valor}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('estado', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.status,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.estado}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),

      // columnHelper.accessor('Group', {
      //   header: 'Grupo',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-4'>
      //       {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
      //       <div className='flex flex-col'>
      //         <Typography color='text.primary' className='font-medium'>
      //           {row.original.Group}
      //         </Typography>
      //         {/* <Typography variant='body2'>{row.original.username}</Typography> */}
      //       </div>
      //     </div>
      //   )
      // }),

      columnHelper.accessor('clienteNombre', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.nombreCliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.clienteNombre}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha_emision', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.fechaEmision,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {String(row.original.fecha_emision)}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('ncf', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.nfc,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.ncf}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('consumo_fecha', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.fechaConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {String(row.original.consumo_fecha)}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('sucursalConsumo', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.empresaConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.sucursalConsumo}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('consumo_producto', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.productoConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.consumo_producto}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('consumo_cantidad', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.cantidadConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.consumo_cantidad}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('consumo_usuario', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.usuarioConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.consumo_usuario}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('terminal', {
        header: TraduccionPages(params)?.Tickets.TicketsTable.terminal,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.terminal}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      })

      /*
      columnHelper.accessor('fullName', {
        header: 'User',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.fullName}
              </Typography>
              <Typography variant='body2'>{row.original.username}</Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('role', {
        header: 'Role',
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <Icon
              className={userRoleObj[row.original.role].icon}
              sx={{ color: `var(--mui-palette-${userRoleObj[row.original.role].color}-main)` }}
            />
            <Typography className='capitalize' color='text.primary'>
              {row.original.role}
            </Typography>
          </div>
        )
      }),
      columnHelper.accessor('currentPlan', {
        header: 'Plan',
        cell: ({ row }) => (
          <Typography className='capitalize' color='text.primary'>
            {row.original.currentPlan}
          </Typography>
        )
      }),
      columnHelper.accessor('billing', {
        header: 'Billing',
        cell: ({ row }) => <Typography>{row.original.billing}</Typography>
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Chip
              variant='tonal'
              className='capitalize'
              label={row.original.status}
              color={userStatusObj[row.original.status]}
              size='small'
            />
          </div>
        )
      }),
      columnHelper.accessor('action', {
        header: 'Action',
        cell: () => (
          <div className='flex items-center'>
            <IconButton>
              <i className='tabler-trash text-[22px] text-textSecondary' />
            </IconButton>
            <IconButton>
              <Link href={getLocalizedUrl('apps/user/view', locale as Locale)} className='flex'>
                <i className='tabler-eye text-[22px] text-textSecondary' />
              </Link>
            </IconButton>
            <OptionMenu
              iconClassName='text-[22px] text-textSecondary'
              options={[
                {
                  text: 'Download',
                  icon: 'tabler-download text-[22px]',
                  menuItemProps: { className: 'flex items-center gap-2 text-textSecondary' }
                },
                {
                  text: 'Edit',
                  icon: 'tabler-edit text-[22px]',
                  menuItemProps: { className: 'flex items-center gap-2 text-textSecondary' }
                }
              ]}
            />
          </div>
        ),
        enableSorting: false
      })
      */
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )


  useEffect(() => {
    setPagination((prev) => ({ ...prev, loading: true }))
    DatosFiltros()

    getTotal()

  }, [pagination.page, pagination.rows])

  const table = useReactTable({
    data: data as any[],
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

  // const getAvatar = (params: Pick<UsersType, 'avatar' | 'fullName'>) => {
  //   const { avatar, fullName } = params

  //   if (avatar) {
  //     return <CustomAvatar src={avatar} size={34} />
  //   } else {
  //     return <CustomAvatar size={34}>{getInitials(fullName as string)}</CustomAvatar>
  //   }
  // }
  // type filters = {
  //   company?: string
  //   initDate?: Date
  //   endDate?: Date
  //   operator?: string
  //   group?: string
  //   terminal?: number
  // }



  function FiltersTickectsMain(
    branch: string,

    //initDate: Date,
    //endDate: Date,
    mes: number,
    year: number,
    state: string,
    clients: number,
    terminal: string,
    ticketNumber: string,
    value: number,
    initSequence: number,
    endSequence: number,
    ncf: string,
    bill: string,
    filterCounter: number
  ) {
    //const initialDate = `${initDate.getUTCFullYear()}/${(initDate.getUTCMonth() + 1).toString().padStart(2, '0')}/${initDate.getUTCDate().toString().padStart(2, '0')}`
    //const endingDate = `${endDate.getUTCFullYear()}/${(endDate.getUTCMonth() + 1).toString().padStart(2, '0')}/${endDate.getUTCDate().toString().padStart(2, '0')}`

    FiltersCall(
      branch,
      mes,
      year,
      state,
      clients,
      terminal,
      ticketNumber,
      value,
      initSequence,
      endSequence,
      ncf,
      bill,
      filterCounter
    )
  }

  return (
    <>
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}
      <Card>
        <CardHeader title={TraduccionPages(params)?.Tickets.TicketsFiltro.titulo} className='pbe-4' />
        {/* <TableFilters setData={setData} tableData={tableData} /> */}
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4 step-2'>
          <FiltersTicketsMain FilterData={FiltersTickectsMain} />
        </CardContent>

        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <CustomTextField
            select
            value={table.getState().pagination.pageSize}
            onChange={(e) => {
              table.setPageSize(Number(e.target.value))

              setPagination((prev) => ({ ...prev, rows: Number(e.target.value), page: 1 }))

            }}
            className='is-[70px]'
          >
            <MenuItem value='10'>10</MenuItem>
            <MenuItem value='25'>25</MenuItem>
            <MenuItem value='50'>50</MenuItem>
          </CustomTextField>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Search User'
              className='is-full sm:is-auto step-3'
            />
            <Button
              color='primary'
              variant='tonal'
              startIcon={<i className='tabler-search' />}
              className='is-full sm:is-auto'
              onClick={() => {
                DatosFiltros()
              }}
            >
              Buscar
            </Button>

            {/* <Button
              variant='contained'
              startIcon={<i className='tabler-plus' />}
              onClick={() => setAddUserOpen(!addUserOpen)}
              className='is-full sm:is-auto'
            >
              Add New User
            </Button> */}
          </div>
        </div>
        {/* {tableData.length === 0 && (
          <Card>
            <CardContent className='flex justify-center flex-col items-start md:items-center md:flex-row gap-4'>
              <CircularProgress />
            </CardContent>
          </Card>
        )} */}
        {tableData?.length >= 0 && (
          <>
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
                {table?.getFilteredRowModel().rows.length === 0 ? (
                  <tbody>
                    <tr>
                      <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                        {(pagination.loading) ? <CircularProgress disableShrink /> : 'No data'}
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
              component={() =>

                //TODO:  1. para implementar la paginación en otro componente, empezar por integrar este componente
                //total = numero total de los datos obtenidos, selectedPage = pagina seleccionada, cuando cambia la paginacion se dispara el onChange
                <TablePaginationComponentv2
                  table={table}
                  total={total}
                  onChange={(e) => {
                    setPagination((prev) => ({ ...prev, page: (Number(e)), loading: true }))
                  }}
                  selectedPage={pagination.page}
                />}
              count={table.getFilteredRowModel().rows.length}
              rowsPerPage={table.getState().pagination.pageSize}
              page={table.getState().pagination.pageIndex}
              onPageChange={(_, page) => {
                table.setPageIndex(page)
                setPagination((prev) => ({ ...prev, page: Number(page) }))
              }}
              onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
            />
          </>
        )}
      </Card>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default TicketsMainTable
