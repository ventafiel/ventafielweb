'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import { Dialog, DialogActions, DialogContent, DialogTitle, Slide } from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import type { TransitionProps } from '@mui/material/transitions'

import moment from 'moment'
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
import type { EstadoCuenta } from '@/types/apps/EstadoCuenta'
import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'
import PaymentsButtons from '@components/PaymentsButtons/page'
import { useFacturasSelecionadasStore } from '@/data/FacturaStore'
import { useShallow } from 'zustand/react/shallow'
import { GetStatusAccount } from '@/libs/StatusAccount/StatusAccountRequest'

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
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({
    itemRank
  })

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

const TableEstadoCuentaAutorizaciones = () => {
  const [rowSelection, setRowSelection] = useState({})
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const params = { clientCode: valor.clientcode, company: valor.companycode }

  const [data, setData] = useState<EstadoCuentaWithAction[]>([])
  const [filteredData, setFilteredData] = useState<EstadoCuentaWithAction[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [estadoFilter, setEstadoFilter] = useState('todos')

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [cardpay, setcardpay] = useState<boolean>(false)
  const [visible, setvisible] = useState<boolean>(true)

  const { addFactura, removeFactura } = useFacturasSelecionadasStore(useShallow(state => ({
    addFactura: state.addFactura,
    removeFactura: state.removeFactura
  })))

  useEffect(() => {
    GetStatusAccount(params).then(response => {
      if (response && typeof response === 'object') {
        const arr = Array.isArray(response) ? response : [response]

        setData(arr)
        setFilteredData(arr)
      }
    }).catch(() => {
      setData([])
      setFilteredData([])
    })
  }, [])

  useEffect(() => {
    if (estadoFilter === 'todos') {
      setFilteredData(data)
    } else if (estadoFilter === 'pago') {
      setFilteredData(data.filter(item => item.importRemain === 0))
    } else if (estadoFilter === 'pendiente') {
      setFilteredData(data.filter(item => item.importRemain !== 0))
    }
  }, [estadoFilter, data])

  const columns = useMemo<ColumnDef<EstadoCuentaWithAction, any>[]>(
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
        cell: ({ row }) => {
          return (
            <Checkbox
              {...{
                checked: row.getIsSelected(),
                disabled: !row.getCanSelect(),
                indeterminate: row.getIsSomeSelected(),
                onChange: (event) => {
                  row.getToggleSelectedHandler()(event)

                  const { importRemain, invoiceNumber } = row.original

                  if (event.target.checked) {
                    addFactura({ importRemain, invoiceNumber })
                  } else {
                    removeFactura({ importRemain, invoiceNumber })
                  }
                }
              }}
            />
          )
        }
      },
      columnHelper.accessor('invoiceNumber', {
        header: '# FACTURA',
        cell: ({ row }) => (
          <Typography className='font-medium' color='primary.main'>
            #{row.original.invoiceNumber}
          </Typography>
        )
      }),
      columnHelper.accessor('postDate', {
        header: 'FECHA',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {moment(row.original.postDate).format('DD-MM-YYYY')}
          </Typography>
        )
      }),
      columnHelper.accessor('Monto', {
        header: 'MONTO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            RD${row.original.importRemain}
          </Typography>
        )
      }),
      columnHelper.accessor('importRemain', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Chip
            label={row.original.importRemain === 0 ? 'Pago' : 'Pendiente'}
            size='small'
            color={row.original.importRemain === 0 ? 'success' : 'default'}
            variant={row.original.importRemain === 0 ? 'filled' : 'outlined'}
          />
        )
      }),
      columnHelper.accessor('invoiceDescription', {
        header: 'DESCRIPCIÓN',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.invoiceDescription}
          </Typography>
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data: filteredData as EstadoCuenta[],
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

  const [open, setOpen] = useState(false)

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

 //eliminar elint desable , solo se agrego para compilar ya que esta pantalla aun no esta terminada 
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const SalirdaPay = () => {
    setcardpay(false)
    setvisible(true)
    handleClose()
  }

  return visible ? (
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
              <Typography className='hidden sm:block'>Mostrar</Typography>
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
              <Button
                variant='contained'
                onClick={() => {
                  handleClickOpen()
                }}
                startIcon={<i className='tabler-currency-dollar' />}
                className='is-full sm:is-auto'
              >
                Pagar
              </Button>
              <img src='/images/cardnet.png' alt='CardNet' />
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder='Buscar Factura'
              className='is-[250px]'
            />
            <CustomTextField
              select
              value={estadoFilter}
              onChange={e => setEstadoFilter(e.target.value)}
              className='is-[150px]'
            >
              <MenuItem value='todos'>Estado</MenuItem>
              <MenuItem value='pago'>Pago</MenuItem>
              <MenuItem value='pendiente'>Pendiente</MenuItem>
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
          <DialogContent>
            <br />
            <Button
              variant='outlined'
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '8px 16px',
                borderColor: '#000000',
                borderRadius: '3px',
                height: '60px',
                width: '510px',
                '&:hover': {
                  backgroundColor: '#f5f5f5',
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
                  <img src='/images/Visa.png' alt='Visa' style={{ width: 40, height: 30 }} />
                  <img src='/images/MasterCard.png' alt='MasterCard' style={{ width: 40, height: 30 }} />
                  <img src='/images/Amex.png' alt='American Express' style={{ width: 40, height: 30 }} />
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
  ) : null
}

export default TableEstadoCuentaAutorizaciones
