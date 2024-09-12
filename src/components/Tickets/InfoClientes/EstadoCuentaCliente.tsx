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
import Grid from '@mui/material/Grid'

// import DialogNewCliente from '@/components/LoyaltyComponents/Clientes/DialogNewCliente'

import TablePagination from '@mui/material/TablePagination'

// import type { TextFieldProps } from '@mui/material/TextField'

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

import {
  getAllCustomers

  // getAllCountries

  // getAllStates,
  // getAllCities,
  // getCustomer
} from '@/libs/FidelizacionApi/FidelizacionRequestApi'

// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'
import { useTheme } from '@mui/material/styles'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { CustomersType } from '@/types/apps/Customers'

// import { valor } from '@/views/Login'

// import { getInitials } from '@/utils/getInitials'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'

// import type { CustomerType } from '@/types/apps/Fidelizacion/Customer'
import { useTour } from '@reactour/tour'
import LineAreaDailySalesChart from '@/components/Tickets/LineAreaDailySalesChart'
import { useParams } from 'next/navigation'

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

// interface Country {
//   countryId: number
//   country: string
//   countryCode: string
// }

// interface Cities {
//   cityId: number
//   city: string
// }
// interface State {
//   regionId: number
//   region: string
//   code: string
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

// const DebouncedInput = ({
//   value: initialValue,
//   onChange,
//   debounce = 500,
//   ...props
// }: {
//   value: string | number
//   onChange: (value: string | number) => void
//   debounce?: number
// } & Omit<TextFieldProps, 'onChange'>) => {
//   // States
//   const [value, setValue] = useState(initialValue)

//   useEffect(() => {
//     setValue(initialValue)
//   }, [initialValue])

//   useEffect(() => {
//     const timeout = setTimeout(() => {
//       onChange(value)
//     }, debounce)

//     return () => clearTimeout(timeout)
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [value])

//   return <CustomTextField {...props} value={value} onChange={e => setValue(e.target.value)} />
// }

const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const EstadoCuentaCliente = () => {
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const params = useParams()
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])
  const theme = useTheme()

  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const [pais, setPais] = useState<number>(0)
  // const [prevPais, setPrevPais] = useState(pais)

  // const [estado, setEstado] = useState<string>('')
  // const [ciudad, setCiudad] = useState<string>('')
  // const [tipo, setTipo] = useState<string>('')
  // const [dialogType, setDialogType] = useState<number>(0)

  let parmas = { pais: 1, empresaid: valor.empresaId, ciudad: 0, estado: 0, tipo: 0 }

  // const datacustomers = UseFidelizacionRequestApi(getAllCustomers, parmas)
  // const datacontries = UseFidelizacionRequestApi(getAllCountries)
  const [series] = useState<any[] | undefined>(undefined)

  // const [countryOptions, setCountryOptions] = useState<Country[]>([])
  // const [countryOptions, setCountryOptions] = useState<Country[]>([])

  // const [estadoOptions, setEstadoOptions] = useState<State[]>([])
  // const [ciudadOptions, setCiudadOptions] = useState<Cities[]>([])

  // const [openCreate, setOpenCreate] = useState<boolean>(false)
  // const [updateTrigger, setUpdateTrigger] = useState(false)

  // const [dataCustomer, setDataCustomer] = useState<CustomerType>()

  // useEffect(() => {
  //   try {
  //     const parmas = { pais: pais, empresaid: valor.empresaId, ciudad: ciudad, estado: estado, tipo: tipo }

  //     // parmas.empresaid = 8

  //     getAllCustomers(parmas).then(result => {
  //       setData(result)
  //     })
  //   } catch (error) {
  //     console.error('Error fetching customers:', error)
  //   }
  // }, [updateTrigger, estado, pais, ciudad, tipo, valor.empresaId])

  // const handleClickOpen = (rowdata: any, type: number) => {
  //   setDialogType(type)

  //   if (type === 0) {
  //     getCustomer(rowdata.tarjetaid).then(result => {
  //       setDataCustomer(result)
  //     })
  //   } else {
  //     setDataCustomer(rowdata)
  //   }

  //   setOpenCreate(true)
  // }

  // const handleClose = () => {
  //   setOpenCreate(false)
  // }

  // const handleCloseUpdate = () => {
  //   setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
  //   setOpenCreate(false)
  // }

  // useEffect(() => {
  //   if (datacontries) {
  //     setCountryOptions(datacontries.data)
  //   }
  // }, [datacontries])

  // const CustomersData = datacustomers.data

  const [rowSelection, setRowSelection] = useState({})
  const [data, setData] = useState([])

  const [globalFilter, setGlobalFilter] = useState('')

  const handleClick = async () => {
    try {
      // parmas.empresaid = 8
      parmas = { pais: 0, empresaid: valor.empresaId, ciudad: 0, estado: 0, tipo: 0 }

      const result = await getAllCustomers(parmas)

      setData(result)
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const columns = useMemo<ColumnDef<CustomerTypeWithAction, any>[]>(
    () => [
      columnHelper.accessor('nombre', {
        header: TraduccionPages(params)!.Tickets.EstadoCuenta.id,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {getAvatar({ avatar: row.original.avatar, nombre: row.original.nombre })}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.nombre}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('puntos', {
        header: TraduccionPages(params)!.Tickets.EstadoCuenta.Numero,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.puntos}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('tarjetaid', {
        header: TraduccionPages(params)!.Tickets.EstadoCuenta.Fecha,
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

      columnHelper.accessor('telefono', {
        header: TraduccionPages(params)!.Tickets.EstadoCuenta.Monto,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.telefono}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('correo', {
        header: TraduccionPages(params)!.Tickets.EstadoCuenta.Concepto,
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

      columnHelper.accessor('tipo', {
        header: TraduccionPages(params)!.Tickets.EstadoCuenta.TIpo,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.country}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('estado', {
        header: TraduccionPages(params)!.Tickets.EstadoCuenta.Usuario,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.estado}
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

  const getAvatar = (params: Pick<CustomersType, 'avatar' | 'nombre'>) => {
    const { avatar, nombre } = params

    if (avatar) {
      return <CustomAvatar src={avatar} skin='light' size={34} />
    } else {
      return (
        <CustomAvatar skin='light' size={34}>
          {nombre as string}
        </CustomAvatar>
      )
    }
  }

  // const EstadoOptions = []

  // useEffect(() => {
  //   getAllCities(parmas.pais)
  //     .then(result => {
  //       setCiudadOptions(result)
  //     })
  //     .catch(error => {
  //       console.error('Error fetching cities:', error)
  //     })

  //   getAllStates(parmas.pais)
  //     .then(result => {
  //       setEstadoOptions(result)
  //     })
  //     .catch(error => {
  //       console.error('Error fetching states:', error)
  //     })

  //   const filteredData = CustomersData?.filter(cliente => {
  //     if (
  //       cliente

  //       // (pais && cliente.pais !== pais) ||
  //       // (estado && cliente.estado !== estado) ||
  //       // (ciudad && cliente.ciudad !== ciudad) ||
  //       // (tipo && cliente.tipo !== tipo)
  //     ) {
  //       return false
  //     }

  //     return true
  //   })

  //   setPrevPais(pais)
  //   setData(filteredData)
  // }, [pais, prevPais, parmas.pais, estado, ciudad, tipo, CustomersData, setData])

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={series!}
            avatarIcon='tabler-credit-card'
            title={TraduccionPages(params).Tickets.EstadoCuenta.CardCredito}
            avatarColor={theme.palette.Slider.warningTrack}
            Porcertanje={80}
            coloricon='warning'
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={series!}
            avatarIcon='tabler-shopping-cart'
            title={TraduccionPages(params).Tickets.EstadoCuenta.CardDebito}
            avatarColor={theme.palette.Slider.errorTrack}
            Porcertanje={80}
            coloricon='error'
          ></LineAreaDailySalesChart>
        </Grid>{' '}
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={series!}
            avatarIcon='tabler-credit-card'
            title={TraduccionPages(params).Tickets.EstadoCuenta.CardBalance}
            avatarColor={theme.palette.Slider.warningTrack}
            Porcertanje={80}
            coloricon='warning'
          ></LineAreaDailySalesChart>
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <LineAreaDailySalesChart
            series={series!}
            avatarIcon='tabler-shopping-cart'
            title={TraduccionPages(params).Tickets.EstadoCuenta.CardTransacciones}
            avatarColor={theme.palette.Slider.errorTrack}
            Porcertanje={80}
            coloricon='error'
          ></LineAreaDailySalesChart>
        </Grid>
      </Grid>
      <br />
      <br />

      <div className=''>
        {/* <DialogNewCliente
          open={openCreate}
          onClose={handleClose}
          onCloseUpdate={handleCloseUpdate}
          type={dialogType}
          data={dataCustomer}
        /> */}
      </div>
      <Card>
        <Grid container spacing={6}>
          <Grid item xs={15} sm={6} md={4} lg={10}>
            <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-10'>
              <Typography variant='h1' fontWeight='bold' className='font-medium' color='text.primary'>
                {TraduccionPages(params).Tickets.EstadoCuenta.titulo}
              </Typography>
            </CardContent>
          </Grid>
        </Grid>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={8} className='step-2'></Grid>
        </CardContent>

        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-4'>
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
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[120px]'
              ></CustomTextField>{' '}
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[120px]'
              ></CustomTextField>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[200px]'
              ></CustomTextField>
              <CustomTextField
                select
                value={table.getState().pagination.pageSize}
                onChange={e => table.setPageSize(Number(e.target.value))}
                className='is-[200px]'
              ></CustomTextField>
            </div>
          </div>
          <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
            <Button variant='tonal' className='is-full sm:is-auto' onClick={handleClick}>
              {TraduccionPages(params)!.FidelizacionSubmenu.ClientesMenu.Funciones.Buscar}
            </Button>
            <div className='step-4'>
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
      </Card>
    </>
  )
}

export default EstadoCuentaCliente
