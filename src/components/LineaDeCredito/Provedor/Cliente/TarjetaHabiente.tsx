'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

import MenuItem from '@mui/material/MenuItem'

import TablePagination from '@mui/material/TablePagination'
import Alert from '@mui/material/Alert'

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

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'
import type { TarjetaHabiente } from '@/types/apps/LineaDeCredito/TarjetaHabienteType'

// Style Imports

import tableStyles from '@core/styles/table.module.css'
import { CircularProgress, Grid } from '@mui/material'
import HorizontalWithSubtitle, { type UserDataType } from './Cards/HorizontalWithSubtitle'
import { ActivarTarjeta, GetTarjetaHabiente, getTarjetaHabienteCards, InactivarTarjeta } from '@/libs/CreditcLine/ticketsClientes'
import { paramsNavigationLc } from './atoms'
import { useAtom } from 'jotai'
import TablePaginationComponentv2 from '@/components/TablePaginationComponentv2'
import OptionMenu from '@/@core/components/option-menu'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type TerminalsTypeWithAction = TarjetaHabiente & {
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

const TableSupport = () => {
  const [rowSelection, setRowSelection] = useState({})
  const [params] = useAtom(paramsNavigationLc)

  //const RequestData = UseFidelizacionHook(GetRequest, valor.clientcode).data

  //const [data, setData] = useState([])
  const [data, setData] = useState<TarjetaHabiente[]>([]);
  const [estado, setEstado] = useState('Todos')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(10)
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState<Boolean>(false)
  const [search, setSearch] = useState('')

  const [tarjetasActivas, setTarjetasActivas] = useState(0)
  const [tarjetasInactivas, setTarjetasInactivas] = useState(0)

  const values = JSON.parse(localStorage.getItem('Values')!)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  const getTarjetaHabiente = async () => {
    try {
      setIsLoading(true);

      const res = await GetTarjetaHabiente({
        clienteId: params.clienteId,
        status: estado,
        rows: rows,
        page: page,
        search: search
      });

      setData(res.data as TarjetaHabiente[]);
      setIsLoading(false);

    } catch (error) {
      setData([])
      setIsLoading(false)
      console.error(error)
    }
  }

  const getCards = async () => {
    try {
      const resCards = await getTarjetaHabienteCards({
        clienteId: params.clienteId
      });

      setTarjetasActivas(resCards.tarjetasActivas || 0);
      setTarjetasInactivas(resCards.tarjetasInactivas || 0);
      setTotal(resCards.total || 0)
    } catch (error) {
      console.error(error);
    }

  }

  const ActivarTarjetaHab = async (id: number) => {

    await ActivarTarjeta({
      clienteid: params.clienteId,
      tarjetahabienteid: id,
      usuarioid: values.usuarioid
    }).then((res) => {
      if (String(res).includes('correctamente')) {
        setAlert({
          message: res,
          severity: 'success'
        })

        refresh()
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

  const InactivarTarjetaHab = async (id: number) => {

    await InactivarTarjeta({
      clienteid: params.clienteId,
      tarjetahabienteid: id,
      usuarioid: values.usuarioid
    }).then((res) => {
      if (String(res).includes('correctamente')) {
        setAlert({
          message: res,
          severity: 'success'
        })

        refresh();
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

  const refresh = () => {
    getTarjetaHabiente();
    getCards();
  }

  setTimeout(() => {
    setAlert(null)
  }, 5000)

  useEffect(() => {
    getTarjetaHabiente();
  }, [page, rows, params])

  useEffect(() => {
    getCards();
  }, [params])

  const [globalFilter, setGlobalFilter] = useState('')

  // if (true) {
  //   setData(fakeTerminalsData)
  // }

  const columns = useMemo<ColumnDef<TerminalsTypeWithAction, any>[]>(
    () => [
      {
        id: 'select',

        cell: ({ row }) => (
          <>
            <div style={{ display: 'inline-block', marginRight: '10px' }}>
              <OptionMenu
                iconClassName='text-[22px] text-textSecondary'
                options={[
                  {
                    text: ' Activar Tarjeta',
                    icon: 'tabler-calendar text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        ActivarTarjetaHab(Number(row.original.tarjetahabienteid));
                      }

                    }
                  },
                  {
                    text: ' Inactivar Tarjeta',
                    icon: 'tabler-calendar text-[22px]',
                    linkProps: {
                      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                    },
                    menuItemProps: {
                      disabled: false,
                      onClick: () => {
                        InactivarTarjetaHab(Number(row.original.tarjetahabienteid));
                      }

                    }
                  }
                ]}
              />
            </div>
            <div style={{ display: 'inline-block' }}>
              <Typography className='font-medium' color='text.primary'>
                {row.original.tarjetahabienteid}
              </Typography>
            </div>
          </>
        )
      },

      columnHelper.accessor('nombre', {
        header: 'NOMBRE',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('identificacion', {
        header: 'IDENTIFICACIÓN',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.identificacion}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('correo', {
        header: 'CORREO ELECTRÓNICO',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.correo}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('status', {
        header: 'ESTATUS',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.status}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as TarjetaHabiente[],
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

  const dataCards: UserDataType[] = [
    {
      title: 'Total',
      value: String(total),
      porcentaje: '',
      porcentajeSubtitle: '',
      avatarIcon: 'tabler-truck',
      avatarColor: 'primary'
    },
    {
      title: 'Total inactivos',
      value: String(tarjetasInactivas),
      porcentaje: '',
      porcentajeSubtitle: '',
      avatarIcon: 'tabler-truck',
      avatarColor: 'primary'
    },
    {
      title: 'Total activas',
      value: String(tarjetasActivas),
      porcentaje: '',
      porcentajeSubtitle: '',
      avatarIcon: 'tabler-truck',
      avatarColor: 'primary'
    }
  ]

  return (
    <div>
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
      <Grid container spacing={4}>
        {dataCards.map((item, i) => (
          <Grid key={i} item xs={4}>
            <HorizontalWithSubtitle {...item} />
          </Grid>
        ))}
      </Grid>
      <Card className='mt-5'>
        <CardContent>
          <Typography variant='h2' component='h2'>
            Tarjeta Habiente
          </Typography>
        </CardContent>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <Typography className='hidden sm:block'>Show</Typography>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={(e) => {
                  table.setPageSize(Number(e.target.value))
                  setPage(1)
                  setRows(Number(e.target.value))
                }}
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
              id='select-sucursal'
              value={estado}
              onChange={e => setEstado(String(e.target.value))}
              className='is-[200px]'
            >
              <MenuItem value={''}>Todos</MenuItem>
              <MenuItem value={'ACT'}>Activo</MenuItem>
              <MenuItem value={'INA'}>Inactivo</MenuItem>
            </CustomTextField>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={(value) => {
                setSearch(String(value))
              }}
              placeholder='Buscar'
              className='is-[250px]'
            />
            <Button variant='contained' onClick={() => { getTarjetaHabiente() }}>Buscar</Button>
            <Buttonexport data={data as object[]} />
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
                    {(isLoading) ? <CircularProgress disableShrink /> : 'No data'}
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
            <TablePaginationComponentv2
              table={table}
              total={total}
              onChange={(e) => {
                setPage(Number(e))
              }}
              selectedPage={page}
            />}
          count={table.getFilteredRowModel().rows.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, page) => {
            table.setPageIndex(page)
            setPage(page)
          }}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
        />
      </Card>
    </div>
  )
}

export default TableSupport
