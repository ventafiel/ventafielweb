'use client'

// React Imports
import { useState, useEffect, useMemo } from 'react'

// Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import moment from 'moment'

// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'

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

import { getConsumos, GetCardsConsumos } from '@/libs/FidelizacionApi/FidelizacionRequestApi'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'

// import CustomAvatar from '@core/components/mui/Avatar'

import Buttonexport from '@/components/utils/Buttonexport'

// Type Imports
import TablePaginationComponent from '@components/TablePaginationComponent'

// import type { ThemeColor } from '@core/types'
import type { ReportsType } from '@/types/apps/Reports'

// import type { Locale } from '@configs/i18n'
// import { getInitials } from '@/utils/getInitials'

// Component Imports

import CustomTextField from '@core/components/mui/TextField'

// Util Imports
// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type CustomerTypeWithAction = ReportsType & {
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
  params: any
}

// Column Definitions
const columnHelper = createColumnHelper<CustomerTypeWithAction>()

const TableReports = ({ params }: Props) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const [pais, setPais] = useState<string>('')
  // const [estado, setEstado] = useState<string>('')
  // const [ciudad, setCiudad] = useState<string>('')
  // const [tipo, setTipo] = useState<string>('')

  const currentMonthIndex = new Date().getMonth() + 1
  const currentYearIndex = new Date().getFullYear()
  const [año, setAño] = useState<string>(currentYearIndex.toString())
  const [mes, setMes] = useState<string>(currentMonthIndex.toString())

  const parmas = { empresaid: valor.empresaId, year: año, month: mes }

  // const datacustomers = UseFidelizacionRequestApi(getConsumos, parmas)

  // CustomersData = datacustomers.data
  const [rowSelection, setRowSelection] = useState({})

  // const [data, setData] = useState(...[CustomersData])

  const [globalFilter, setGlobalFilter] = useState('')

  const [data, setData] = useState([])

  // Hooks
  // const { lang: locale } = useParams()

  const cardsResults = UseFidelizacionRequestApi(GetCardsConsumos, parmas)

  useEffect(() => {
    try {
      parmas.empresaid = valor.empresaId

      getConsumos(parmas).then(data => {
        setData(data.consumos)
      })
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }, [mes, año])

  console.log(cardsResults.data)

  const handleClick = async () => {
    try {
      parmas.empresaid = valor.empresaId

      const result = await getConsumos(parmas)

      setData(result.consumos)
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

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

      columnHelper.accessor('id', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.ID,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {/* {getAvatar({ avatar: row.original.avatar, nombre: row.original.nombre })} */}
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.id}
              </Typography>
              {/* <Typography variant='body2'>{row.original.companyEmail}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Fecha,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {moment(row.original.fecha).format('DD-MM-YYYY')}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('tarjetaid', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Tarjeta,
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

      columnHelper.accessor('puntos', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Puntos,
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

      columnHelper.accessor('valor', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Valor,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.valor}
              </Typography>
            </div>
          </div>
        )
      }),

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

      columnHelper.accessor('boletos_cantidad', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Boletos,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.boletos_cantidad}
              </Typography>
            </div>
          </div>
        )
      }),

      columnHelper.accessor('identificacion', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Identificacion,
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

      columnHelper.accessor('nombre', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Nombre,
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
      columnHelper.accessor('detalle', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Detalle,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.detalle}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cantidad', {
        header: TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.TablasFidelizacion.Cantidad,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col'>
              <Typography className='font-medium' color='text.primary'>
                {row.original.cantidad}
              </Typography>
            </div>
          </div>
        )
      })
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
    data: data as ReportsType[],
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

  // const getAvatar = (params: Pick<ReportsType, 'avatar' | 'nombre'>) => {
  //   const { avatar, nombre } = params

  //   if (avatar) {
  //     return <CustomAvatar src={avatar} skin='light' size={34} />
  //   } else {
  //     return (
  //       <CustomAvatar skin='light' size={34}>
  //         {nombre as string}
  //       </CustomAvatar>
  //     )
  //   }
  // }

  // useEffect(() => {
  //   const filteredData = CustomersData?.filter(report => {
  //     // const fecha = new Date(report.Fecha)

  //     if (
  //       (pais && report.pais !== pais) ||
  //       (estado && report.estado !== estado) ||
  //       (ciudad && report.ciudad !== ciudad) ||
  //       // (año && fecha.getFullYear() !== año) ||

  //       // (mes && fecha.getMonth() + 1 !== mes) ||

  //       (company && report.company !== company) ||
  //       (company && report.tipocliente !== company) ||
  //       (tipo && report.tipo !== tipo)
  //     ) {
  //       return false
  //     }

  //     return true
  //   })

  //   setData(filteredData)
  // }, [pais, estado, ciudad, tipo, CustomersData, setData, año, mes, company]) // Asegúrate de incluir `año` y `mes` en las dependencias.

  function getMonthsList() {
    const months = [
      { id: 1, name: 'Enero' },
      { id: 2, name: 'Febrero' },
      { id: 3, name: 'Marzo' },
      { id: 4, name: 'Abril' },
      { id: 5, name: 'Mayo' },
      { id: 6, name: 'Junio' },
      { id: 7, name: 'Julio' },
      { id: 8, name: 'Agosto' },
      { id: 9, name: 'Septiembre' },
      { id: 10, name: 'Octubre' },
      { id: 11, name: 'Noviembre' },
      { id: 12, name: 'Diciembre' }
    ]

    // const monthsList = months.slice(currentMonthIndex).concat(months.slice(0, currentMonthIndex))

    return months
  }

  function getYearsList() {
    const currentYear = new Date().getFullYear()

    const yearsList = []

    for (let i = 0; i < 5; i++) {
      yearsList.push(currentYear - i)
    }

    return yearsList
  }

  const monthsList = getMonthsList()

  const yearsList = getYearsList()

  return (
    <Card>
      <Grid container spacing={6}>
        <Grid item xs={15} sm={6} md={4} lg={8}>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
            <Typography variant='h1' fontWeight='bold' className='font-medium' color='text.primary'>
              {TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.ReporteConsumo}
            </Typography>
          </CardContent>
        </Grid>
      </Grid>
      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
        <Grid container spacing={8}>
          <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-year'
              value={año}
              onChange={e => setAño(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>
                {TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Año}
              </MenuItem>
              {/* Itera sobre los años para generar opciones */}
              {yearsList.map((year, index) => (
                <MenuItem key={index} value={year}>
                  {year}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-month'
              value={mes}
              onChange={e => setMes(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>
                {TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.LabelsFidelizacion.Mes}
              </MenuItem>
              {/* Itera sobre los meses para generar opciones */}
              {monthsList.map((month, index) => (
                <MenuItem key={index} value={month.id}>
                  {month.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={15} sm={8} md={5} lg={3}>
            {/* <CustomTextField
              select
              id='select-country'
              value={company}
              onChange={e => setCompany(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Compañia</MenuItem>

              {CiudadOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField> */}
          </Grid>
          <Grid item xs={15} sm={8} md={5} lg={3}>
            {/* <CustomTextField
              select
              id='select-country'
              value={tipo}
              onChange={e => setTipo(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Numero de Tarjeta</MenuItem>

              {TipoOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField> */}
          </Grid>

          {/* <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={pais}
              onChange={e => setPais(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Países</MenuItem>

              {countryOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid> */}
          {/* <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={estado}
              onChange={e => setEstado(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Estado</MenuItem>

              {EstadoOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid> */}
          {/* <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={ciudad}
              onChange={e => setCiudad(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Ciudad</MenuItem>

              {CiudadOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
          <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={tipo}
              onChange={e => setTipo(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Tipo</MenuItem>

              {TipoOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid> */}

          {/* <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={tipocliente}
              onChange={e => setTipocliente(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Tipo Cliente</MenuItem>

              {countryOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid> */}
          {/* <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={estado}
              onChange={e => setEstado(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Estado</MenuItem>

              {EstadoOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid> */}
          {/* <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={ciudad}
              onChange={e => setCiudad(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Ciudad</MenuItem>

              {CiudadOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid> */}
          {/* <Grid item xs={15} sm={8} md={5} lg={3}>
            <CustomTextField
              select
              id='select-country'
              value={tipo}
              onChange={e => setTipo(e.target.value)}
              className='is-[250px]'
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value=''>Tipo</MenuItem>

              {TipoOptions.map(option => (
                <MenuItem key={option.id} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid> */}
        </Grid>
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
          </div>
        </div>
        <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder={TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.Funciones.Buscar}
            className='is-[250px]'
          />
          <Button
            variant='tonal'
            startIcon={<i className='tabler-search' />}
            className='is-full sm:is-auto'
            onClick={handleClick}
          >
            {TraduccionPages(params).FidelizacionSubmenu.ClientesMenu.Funciones.Buscar}
          </Button>
          <Buttonexport data={data} />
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

export default TableReports
