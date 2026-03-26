'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

import TablePagination from '@mui/material/TablePagination'
import Snackbar from '@mui/material/Snackbar'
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
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { CustomersType } from '@/types/apps/GiftCard/Customers'

// import type { Locale } from '@configs/i18n'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import OptionMenu from '@/@core/components/option-menu'
import { ActivateCard, AnularCard, InactivateCard } from '@/libs/GiftCardApi/ClientesRequest'
import EditCardDrawer from './EditCardDrawer'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = CustomersType & {
  action?: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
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
  CustomersData: any
  updateData: () => void
}

// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const TableCustomers = ({ CustomersData, params, updateData }: Props) => {
  const { rnc } = JSON.parse(localStorage.getItem('Values')!)
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[CustomersData])
  const [customerData, setCustomerData] = useState<CustomersType>()
  const [globalFilter, setGlobalFilter] = useState('')
  const [open, setOpen] = useState(false)

  const [openSnackbar, setOpenSnackbar] = useState(false)
  const [alertInfo, setAlertInfo] = useState({ message: '', severity: 'success' as 'success' | 'error' })

  const handleClickOpen = (rowdata: any) => {
    setCustomerData(rowdata)
    setOpen(true)
  }

  // Hooks
  // const { lang: locale } = useParams()

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('action', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Accion,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <PermisosAcciones
              options={[
                {
                  text: row.original.status == 'INA' ? TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.activar : TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.desactivar,
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.DESACTIVAR_GIFTCARD,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      try {
                        const { tarjetaid, status } = row.original

                        if (status == 'INA') {
                          await ActivateCard({ tarjetaid, rnc, empresaid: valor.empresaId, usuarioid: valor.usuarioid })
                          setAlertInfo({ message: 'Tarjeta activada correctamente.', severity: 'success' })
                        } else {
                          await InactivateCard({ tarjetaid, rnc, empresaid: valor.empresaId, usuarioid: valor.usuarioid })
                          setAlertInfo({ message: 'Tarjeta desactivada correctamente.', severity: 'success' })
                        }

                        setOpenSnackbar(true)
                        updateData()
                      } catch (error) {
                        setAlertInfo({ message: 'Ocurrió un error al cambiar el estado.', severity: 'error' })
                        setOpenSnackbar(true)
                      }
                    }
                  }
                },
                {
                  text: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.desactivaTarjeta,
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.CANCELAR_TARJETA,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      try {
                        const { tarjetaid } = row.original

                        await AnularCard({ tarjetaid, rnc, empresaid: valor.empresaId, usuarioid: valor.usuarioid })
                        setAlertInfo({ message: 'Tarjeta anulada correctamente.', severity: 'success' })
                        setOpenSnackbar(true)
                        updateData()
                      } catch (error) {
                        setAlertInfo({ message: 'Ocurrió un error al anular la tarjeta.', severity: 'error' })
                        setOpenSnackbar(true)
                      }
                    }
                  }
                },
                {
                  text: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.ModificarInformacion,
                  icon: 'tabler-edit text-[22px]',
                  accionId: ACTION_IDS.MODIFICAR_INFORMACION_GIFTCARD,
                  menuItemProps: {
                    className: 'flex items-center gap-2 text-textSecondary',
                    onClick: async () => {
                      handleClickOpen(row.original)
                    }
                  }
                }
              ]}
            >
              {(filteredOptions) => (
                <OptionMenu
                  iconClassName='text-[22px] text-textSecondary step-4'
                  tourProps={4}
                  tourClass='step-5'
                  options={filteredOptions}
                />
              )}
            </PermisosAcciones>
          </div>
        ),
        enableSorting: false
      }),

      columnHelper.accessor('nombre', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('tarjetaid', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Tarjeta,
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
      columnHelper.accessor('status', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Estado,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.status}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('monto_ultimo_consumo', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.UltimoConsumo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.monto_ultimo_consumo || 0}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('balance', {
        header: TraduccionPages(params).Giftcard.GiftCardMenu.Tablas.Balance,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                ${row.original.balance}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: data as CustomersType[],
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

  useEffect(() => {
    const filteredData = CustomersData

    setData(filteredData)
  }, [CustomersData, setData])

  return (
    <Card>
      <EditCardDrawer open={open} setOpen={setOpen} data={customerData} updateTable={updateData} />
      <Grid container spacing={6}>
        <Grid item xs={15} sm={6} md={4} lg={2}>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'></CardContent>
        </Grid>
      </Grid>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(params).Giftcard.GiftCardMenu.Funciones.Buscar}
              className='is-[250px] step-2'
            />
          </div>
        </div>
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
          <div className='step-3'>
            <Buttonexport data={data} />
          </div>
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

      <Snackbar open={openSnackbar} autoHideDuration={4000} onClose={() => setOpenSnackbar(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert variant='filled' elevation={6} onClose={() => setOpenSnackbar(false)} severity={alertInfo.severity} sx={{ width: '100%' }}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </Card>
  )
}

export default TableCustomers
