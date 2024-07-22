'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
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

import Buttonexport from '@/components/utils/Buttonexport'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'

import { GetEmpresasByEmpresaid } from '@/libs/UserData'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'

// import DialogCreateSucursales from '@/components/MyCompanyComponets/Sucursales/DialogCreateSucursales'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}
type optionsEmpresas = {
  empresaid: number
  nombre: string
  rnc: string
}[]
type CustomerTypeWithAction = SucursalesTypes & {
  action?: string
}

// type InvoiceStatusObj = {
//   [key: string]: {
//     icon: string
//     color: ThemeColor
//   }
// }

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

// // Vars
// const invoiceStatusObj: InvoiceStatusObj = {
//   Sent: { color: 'secondary', icon: 'tabler-send-2' },
//   Paid: { color: 'success', icon: 'tabler-check' },
//   Draft: { color: 'primary', icon: 'tabler-mail' },
//   'Partial Payment': { color: 'warning', icon: 'tabler-chart-pie-2' },
//   'Past Due': { color: 'error', icon: 'tabler-alert-circle' },
//   Downloaded: { color: 'info', icon: 'tabler-arrow-down' }
// }

type Props = {
  SucursalesData: SucursalesTypes[]
  params: any
}

// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const SucursalesListTable = ({ params }: Props) => {
  const Values = JSON.parse(localStorage.getItem('Values')!)

  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState<SucursalesTypes[]>([])

  const [globalFilter, setGlobalFilter] = useState('')
  const [status, setStatus] = useState('ACT')

  // const [setCreate] = useState<boolean>(false)

  const [prevStatus, setPrevStatus] = useState(status)

  const optionsEmpresas = UseFidelizacionHook(GetEmpresasByEmpresaid, Values.empresaId).data as optionsEmpresas
  const [empresa, setEmpresa] = useState(0)

  const param = {
    rnc: Values.rnc,
    status: status
  }

  const SucursalesData = UseFidelizacionHook(GetSucursales, param)

  const dataStatus = [
    {
      name: 'Todos',
      id: 'All'
    },
    {
      name: 'Activo',
      id: 'ACT'
    },
    {
      name: 'Inactivo',
      id: 'INA'
    }
  ]

  useEffect(() => {
    if (SucursalesData.data) {
      setData(SucursalesData.data)

      console.log(SucursalesData.data, 'data')
      console.log(data, 'tabla')

      // setData(SucursalesData)
    }
  }, [SucursalesData.data])

  useEffect(() => {
    if (status != prevStatus) {
      GetSucursales(param).then(res => {
        setData(res)
      })
    }

    setPrevStatus(status)
  }, [status, param, prevStatus])

  useEffect(() => {
    if (optionsEmpresas) {
      console.log(optionsEmpresas[0], 'nombr4e')
    }

    // setData(prevState => ({ ...prevState, ...SucursalesData.data }))
  }),
    [optionsEmpresas]

  // Hooks

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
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
        cell: ({ row }) => (
          <Checkbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler()
            }}
          />
        )
      },

      columnHelper.accessor('Customer', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Clientes,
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
      columnHelper.accessor('CustomerID', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.ClientesID,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.rnc}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('Country', {
        header: TraduccionPages(params)!.Empresa.EmpresaSubMenu.TablasEmpresa.Pais,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.country}
              </Typography>
            </div>
          </div>
        )
      })

      // columnHelper.accessor('Orders', {
      //   header: 'Orders',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           1
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),

      // columnHelper.accessor('Monto', {
      //   header: 'Total Spent',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           200
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // })

      // columnHelper.accessor('direccion1', {
      //   header: 'Dirreccion',
      //   cell: ({ row }) => (
      //     <div className='flex items-center gap-3'>
      //       <div className='flex flex-col'>
      //         <Typography className='font-medium' color='text.primary'>
      //           {row.original.direccion1}
      //         </Typography>
      //       </div>
      //     </div>
      //   )
      // }),
    ],
    []
  )

  // useEffect(() => {
  //   const filteredData = invoiceData?.filter(invoice => {
  //     if (status && invoice.invoiceStatus.toLowerCase().replace(/\s+/g, '-') !== status) return false

  //     return true
  //   })

  //   setData(filteredData)
  // }, [status,])

  const table = useReactTable({
    data: data as SucursalesTypes[],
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

  // const getAvatar = (params: Pick<SucursalesTypes, 'avatar' | 'Nombre'>) => {
  //   const { avatar, Nombre } = params

  //   if (avatar) {
  //     return <CustomAvatar src={avatar} skin='light' size={34} />
  //   } else {
  //     return (
  //       <CustomAvatar skin='light' size={34}>
  //         {getInitials(Nombre as string)}
  //       </CustomAvatar>
  //     )
  //   }
  // }

  // useEffect(() => {
  //   const filteredData = SucursalesData

  //   setData(filteredData)
  // }, [SucursalesData, setData])

  // const handleOnClick = () => {
  //   setCreate(true)
  // }

  // const handleClose = () => {
  //   setCreate(false)
  // }

  return (
    <Card>
      {/* <DialogCreateSucursales open={false} onClose={handleClose} /> */}
      <Grid container spacing={6}>
        <Grid item xs={15} sm={6} md={4} lg={2}>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
            <Typography
              variant='h1' // Cambia el tamaño de la letra a un tamaño grande (h4)
              fontWeight='bold' // Aplica negritas al texto
              className='font-medium'
              color='text.primary'
            >
              {TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Sucursales}
            </Typography>
          </CardContent>
        </Grid>
      </Grid>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <Grid container spacing={8}>
          <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              fullWidth
              required
              id='select-company'
              value={empresa}
              onChange={e => setEmpresa(Number(e.target.value))}
              SelectProps={{ displayEmpty: true }}
            >
              {optionsEmpresas.map((option: any) => (
                <MenuItem key={option.empresaid} value={option.empresaid}>
                  {option.nombre}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>

          <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              fullWidth
              required
              id='select-company'
              value={status}
              onChange={e => setStatus(String(e.target.value))}
              SelectProps={{ displayEmpty: true }}
            >
              {dataStatus.map((option: any) => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
        </Grid>
      </CardContent>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-2'>
            <DebouncedInput
              value={globalFilter ?? ''}
              onChange={value => setGlobalFilter(String(value))}
              placeholder={TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Buscar}
              className='is-[250px]'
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
          <Buttonexport data={data} />
          <Button variant='contained' startIcon={<i className='tabler-plus' />} className='is-full sm:is-auto'>
            {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.NuevaSucursal}
          </Button>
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
    </Card>
  )
}

export default SucursalesListTable
