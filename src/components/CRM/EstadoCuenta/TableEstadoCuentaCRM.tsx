'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'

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

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import type { TransitionProps } from '@mui/material/transitions'
import { Dialog, DialogActions, DialogContent, DialogTitle, Slide } from '@mui/material'
import React from 'react'

import PaymentsButtons from '@components/PaymentsButtons/page'
import CustomAvatar from '@core/components/mui/Avatar'
import { GetEstadoCuenta } from '@/libs/CRMApi/EstadoCuentaRequestApi'
import type { estadoCuentaType } from '@/types/apps/CRM/EstadoCuentaTypes'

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

type EstadoCuentaWithAction = estadoCuentaType & {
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
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [rowSelection, setRowSelection] = useState({})
  const [estado, setEStado] = useState('null')
  const [year, setYear] = useState('0')
  const [month, setMonth] = useState('0')

  const [data, setData] = useState<Array<estadoCuentaType>>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const [, setcardpay] = useState<boolean>(false)
  const [, setvisible] = useState<boolean>(true)

  const params = {
    closed: estado,
    year: year,
    month: month,
    sellerId: valor.sellerId
  }

  useEffect(() => {
    GetEstadoCuenta(params).then(response => {
      setData(response)
    })
  }, [estado, year, month])

  const columns = useMemo<ColumnDef<EstadoCuentaWithAction, any>[]>(
    () => [
      columnHelper.accessor('invoice', {
        header: ' # Factura',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                #{row.original.invoice}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('closed', {
        header: ' Estado ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.closed == true ? (
                  <CustomAvatar variant='circular' skin='light' color='success'>
                    <i className={classnames('tabler-check', `text-[28px]`)} />
                  </CustomAvatar>
                ) : (
                  <CustomAvatar variant='circular' skin='light' color='warning'>
                    <i className={classnames('tabler-chart-pie-2', `text-[28px]`)} />
                  </CustomAvatar>
                )}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('amount', {
        header: ' Cliente ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Grid container>
                <Grid item xs={1.6}>
                  {getAvatar({ avatar: '' })}
                </Grid>
                <Grid container xs={8}>
                  <Grid item xs={12}>
                    <Typography className='font-medium' color='text.primary'>
                      {row.original.name}
                    </Typography>
                  </Grid>
                  <Grid item>
                    <Typography className='font-medium' color='text.secundary'>
                      {row.original.email}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('amount', {
        header: ' Ventas ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.amount}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('createDate', {
        header: ' Fecha ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.createDate}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('commissionAmount', {
        header: ' Comision ',
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.commissionAmount}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    []
  )

  const getAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={34} />
  }

  const table = useReactTable({
    data: data as estadoCuentaType[],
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

  const handleClose = () => {
    setOpen(false)
    setCurrentStep(41)
  }

  if (open) {
    setCurrentStep(40)
  }

  function getYearsList() {
    const currentYear = new Date().getFullYear()

    const yearsList = []

    for (let i = 0; i < 11; i++) {
      yearsList.push(currentYear - i)
    }

    return yearsList
  }

  const yearsList = getYearsList()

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
            <CustomTextField select value={estado} className='is-[150px]' onChange={e => setEStado(e.target.value)}>
              <MenuItem value='null'>Estado</MenuItem>
              <MenuItem value='true'>Pagado</MenuItem>
              <MenuItem value='false'>Pendiente</MenuItem>
            </CustomTextField>
            <CustomTextField select value={month} className='is-[150px]' onChange={e => setMonth(e.target.value)}>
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

            <CustomTextField select value={year} className='is-[150px]' onChange={e => setYear(e.target.value)}>
              <MenuItem value='0'>Año</MenuItem>
              {yearsList.map((year, index) => (
                <MenuItem key={index} value={year}>
                  {year}
                </MenuItem>
              ))}
            </CustomTextField>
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
