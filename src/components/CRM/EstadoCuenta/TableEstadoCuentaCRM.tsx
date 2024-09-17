'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
import Link from 'next/link'
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import moment from 'moment'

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

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

import type { EstadoCuenta } from '@/types/apps/EstadoCuenta'
import type { Locale } from '@configs/i18n'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { GetStatusAccount } from '@/libs/StatusAccount/StatusAccountRequest'
import CustomTextField from '@core/components/mui/TextField'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import type { TransitionProps } from '@mui/material/transitions'
import { Dialog, DialogActions, DialogContent, DialogTitle, Slide } from '@mui/material'
import React from 'react'

import PaymentsButtons from '@components/PaymentsButtons/page'
import { useFacturasSelecionadasStore } from '@/data/FacturaStore'
import { useShallow } from 'zustand/react/shallow'
import CustomAvatar from '@core/components/mui/Avatar'

import Box from '@mui/material/Box'
import { useTour } from '@reactour/tour'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type EstadoCuentaWithAction = EstadoCuenta & {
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
  param: any
}

const columnHelper = createColumnHelper<EstadoCuentaWithAction>()

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction='up' ref={ref} {...props} />
})

const TableEstadoCuentaCRM = () => {
  const { setCurrentStep } = useTour()
  const [rowSelection, setRowSelection] = useState({})
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const params = { clientCode: valor.clientcode, company: valor.companycode }
  const datacustomers = UseFidelizacionRequestApi(GetStatusAccount, params)

  const dataSellers = [
    {
      invoiceNumber: '#4910',
      status: 'Paid',
      client: 'John Doe',
      sales: 'RD$ 10,454.72',
      date: '2024-09-15',
      commission: 'RD$ 1,045.47'
    },
    {
      invoiceNumber: '#4911',
      status: 'Pending',
      client: 'Jane Smith',
      sales: 'RD$ 5,300.00',
      date: '2024-09-14',
      commission: 'RD$ 530.00'
    },
    {
      invoiceNumber: '#4912',
      status: 'Cancelled',
      client: 'Michael Johnson',
      sales: 'RD$ 8,700.00',
      date: '2024-09-13',
      commission: 'RD$ 870.00'
    },
    {
      invoiceNumber: '#4913',
      status: 'Paid',
      client: 'Emily Davis',
      sales: 'RD$ 2,450.00',
      date: '2024-09-12',
      commission: 'RD$ 245.00'
    },
    {
      invoiceNumber: '#4914',
      status: 'Pending',
      client: 'David Brown',
      sales: 'RD$ 9,600.00',
      date: '2024-09-11',
      commission: 'RD$ 960.00'
    },
    {
      invoiceNumber: '#4915',
      status: 'Paid',
      client: 'Sophia Wilson',
      sales: 'RD$ 12,340.00',
      date: '2024-09-10',
      commission: 'RD$ 1,234.00'
    },
    {
      invoiceNumber: '#4916',
      status: 'Cancelled',
      client: 'James White',
      sales: 'RD$ 7,500.00',
      date: '2024-09-09',
      commission: 'RD$ 750.00'
    }
  ]

  const [data, setData] = useState(dataSellers)
  const [globalFilter, setGlobalFilter] = useState('')

  // useEffect(() => {
  //   if (datacustomers.data && typeof datacustomers.data === 'object') {
  //     setData(...[datacustomers.data])
  //   }
  // }, [datacustomers.data])a

  // Hooks
  const { lang: locale } = useParams()

  const addFactura = useFacturasSelecionadasStore(useShallow(state => state.addFactura))

  const [cardpay, setcardpay] = useState<boolean>(false)
  const [visible, setvisible] = useState<boolean>(true)

  const columns = useMemo<ColumnDef<EstadoCuentaWithAction, any>[]>(
    () => [
      columnHelper.accessor('invoiceNumber', {
        header: ' # Factura',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                #4910
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('invoiceNumber', {
        header: ' Estado ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                <CustomAvatar variant='circular' skin='light' color='success'>
                  <i className={classnames('tabler-check', `text-[28px]`)} />
                </CustomAvatar>
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('invoiceNumber', {
        header: ' Cliente ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                <CustomAvatar variant='circular' skin='light' color='warning'>
                  <i className={classnames('tabler-chart-pie-2', `text-[28px]`)} />
                </CustomAvatar>
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('invoiceNumber', {
        header: ' Ventas ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                #4910
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('invoiceNumber', {
        header: ' Fecha ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                #4910
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('invoiceNumber', {
        header: ' Comision ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                #4910
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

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

  const [open, setOpen] = React.useState(false)

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setCurrentStep(41)
  }

  // manejo de items selecionado

  const SalirdaPay = () => {
    setcardpay(false)
    setvisible(true)
    handleClose()
  }

  if (open) {
    setCurrentStep(40)
  }

  return (
    <>
      <Card>
        <Grid container spacing={6}>
          <Grid item xs={15} sm={6} md={4} lg={2}>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'></CardContent>
          </Grid>
        </Grid>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={8}></Grid>
        </CardContent>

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
              {/* <Button
                variant='contained'
                onClick={() => {
                  //console.log('pagar was clicked')
                  handleClickOpen()
                }}
                component={Link}
                startIcon={<i className='tabler-currency-dollar' />}
                href={getLocalizedUrl('/MyCompany/EstadoCuenta', locale as Locale)}
                className='is-full sm:is-auto step-40'
              >
                {TraduccionPages(useParams()).Empresa.EmpresaSubMenu.Funciones.Pagar}
              </Button> */}
              {/* <img src='/images/cardnet.png' alt='CardNet' /> */}
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Typography className='font-medium' color='text.primary'>
              RD$ 10,454.72 <br /> Pendientes por Pagar
            </Typography>
            <CustomAvatar variant='rounded' skin='light' color='warning'>
              <i className={classnames('tabler-chart-pie-2', `text-[28px]`)} />
            </CustomAvatar>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(useParams()).Empresa.EmpresaSubMenu.Funciones.Buscar}
              className='is-[250px]'
            />
            <CustomTextField
              select
              id='select-country'
              className='is-[150px]'
              SelectProps={{ displayEmpty: true }}
              label='Estado'
            ></CustomTextField>
            <CustomTextField
              select
              id='select-country'
              className='is-[150px]'
              SelectProps={{ displayEmpty: true }}
              label='Mes'
            ></CustomTextField>

            <CustomTextField
              select
              id='select-country'
              className='is-[150px]'
              SelectProps={{ displayEmpty: true }}
              label='Año'
            ></CustomTextField>
          </div>
        </CardContent>
        <Dialog
          open={open}
          TransitionComponent={Transition}
          keepMounted
          onClose={handleClose}
          aria-describedby='alert-dialog-slide-description'
        >
          <DialogTitle>
            {' '}
            <h2> {'Selecione un metodo de pago'} </h2>{' '}
          </DialogTitle>
          <DialogContent className='step-41'>
            <br />
            <Button
              variant='outlined'
              sx={{
                display: 'flex',
                justifyContent: 'center', // Centrar contenido horizontalmente
                alignItems: 'center', // Alinear contenido verticalmente
                padding: '8px 16px',
                borderColor: '#000000',
                borderRadius: '3px',
                height: '60px',
                width: '510px',
                '&:hover': {
                  backgroundColor: '#f5f5f5', // Color de fondo en hover
                  borderColor: '#000000'
                }
              }}
              onClick={() => {
                setcardpay(true)
                setvisible(false)
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box sx={{ fontSize: '16px', fontWeight: '500', color: '#000000' }}>Tarjeta de Crédito</Box>
                <Box sx={{ display: 'flex', gap: '8px' }}>
                  <img src='/images/visa.png' alt='Visa' style={{ width: 40, height: 30 }} />
                  <img src='/images/mastercard.png' alt='MasterCard' style={{ width: 40, height: 30 }} />
                  <img src='/images/amex.png' alt='American Express' style={{ width: 40, height: 30 }} />
                </Box>
              </Box>
            </Button>

            <br />
            <br />
            <div>
              <PaymentsButtons callback={handleClose} />
            </div>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancelar</Button>
          </DialogActions>
        </Dialog>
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
    </>
  )
}

export default TableEstadoCuentaCRM
