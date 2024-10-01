'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// // Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'

// import CardHeader from '@mui/material/CardHeader'
// import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Grid from
// import Chip from '@mui/material/Chip'
import Checkbox from '@mui/material/Checkbox'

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
import TablePaginationComponent from '@components/TablePaginationComponent'
import CustomTextField from '@core/components/mui/TextField'

// import CustomAvatar from '@core/components/mui/Avatar'

// // Util Imports
// import { getInitials } from '@/utils/getInitials'

// import { getLocalizedUrl } from '@/utils/i18n'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

//import FiltersGanadoresSorteo from '@/app/[lang]/(dashboard)/Sorteo/GanadoresSorteo/filtersGamdoresSorteo'
import { Icon } from '@mui/material'
import Buttonexport from '@/components/utils/Buttonexport'

// import CustomAvatar from '@/@core/components/mui/Avatar'
// import { getInitials } from '@/utils/getInitials'
import { GetSatisfaccion } from '@/libs/ShoppingApi/OrdenesRequest'

// import { TraduccionPages } from '@/utils/TraduccionPages'
// import Buttonexport from '../utils/Buttonexport'

// import AddNewProductDialog from './AddNewProduct'

// import CardsGanadoresSorteo from './cardsGanadoresSorteo'
// import FiltersGanadoresSorteo from './filtersGamdoresSorteo'
// import Table from '@mui/material/Table'
import { format } from 'date-fns'
import CustomAvatar from '@/@core/components/mui/Avatar'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

type UsersTypeWithAction = any & {
  action?: string
}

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

type Ratings = {
  ID: number
  ClienteID: number
  EmpresaID: number
  PaymentID: number
  Subtotal: number
  Total: number
  StatusID: number
  Fecha: Date
  review: number
  comment: string
  ProductoID: number
  NombreEstado: string
  nombreProducto: string
  imagenCliente: string
  imagenProducto: string
  nombreCliente: string
}

// Column Definitions
const columnHelper = createColumnHelper<UsersTypeWithAction>()

const TablaSatisfaccion = ({ tableData }: { tableData?: any[] }) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // States
  // const [addUserOpen, setAddUserOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')
  const [reviewFilter, setReviewFilter] = useState<string | ''>('') 
  // const [status, setStatus] = useState<Ratings[]>()
  const filteredData = useMemo(() => {
    if (!data) return []; 
    
    if (reviewFilter !== '') {
      return data.filter(item => item.review == reviewFilter);
    }
  
    return data;
  }, [data, reviewFilter]);
  
  // Hooks
  // const { lang: locale } = useParams()

  useEffect(() => {
    const params = {
      empresaid: valor.empresaId
    }

    GetSatisfaccion(params)
      .then(result => {
        setData(result)
      })
      .catch(error => {
        console.error('Error fetching states:', error)
      })
  }, [valor.empresaId])

  const columns = useMemo<ColumnDef<UsersTypeWithAction, Ratings>[]>(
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
      columnHelper.accessor('nombreProducto', {
        header: 'Producto',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getimagenProducto({
              imagenProducto: row.original.imagenProducto,
              nombreProducto: row.original.nombreProducto
            })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.nombreProducto}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('reviewer', {
        header: 'Reviewer',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {getAvatar({ imagenCliente: row.original.imagenCliente, nombreCliente: row.original.nombreCliente })}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.nombreCliente}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('review', {
        header: 'Review',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium whitespace-pre-wrap'>
                {row.original.review === 1 ? (
                  <div className='flex items-center'>
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                  </div>
                ) : row.original.review === 2 ? (
                  <div className='flex items-center'>
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled  ' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                  </div>
                ) : row.original.review === 3 ? (
                  <div className='flex items-center'>
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                  </div>
                ) : row.original.review === 4 ? (
                  <div className='flex items-center'>
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled  ' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#2F2B3D29' }} />
                  </div>
                ) : row.original.review === 5 ? (
                  <div className='flex items-center'>
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled  ' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                    <i className='tabler-star-filled' style={{ color: '#FF9F43' }} />
                  </div>
                ) : (
                  <Typography>No califico el producto</Typography>
                )}
                <br />
                <strong>{row.original.comment}</strong>
                <br />
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('fecha', {
        header: 'Fecha',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.fecha ? format(new Date(row.original.fecha), 'dd/MM/yyyy') : 'No disponible'}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const table = useReactTable({
    data: filteredData as any[] ,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter,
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

  const getAvatar = (params: Pick<Ratings, 'imagenCliente' | 'nombreCliente'>) => {
    const { imagenCliente } = params

    if (imagenCliente) {
      return <CustomAvatar src={imagenCliente} skin='light' size={34} />
    } else return <CustomAvatar skin='light' size={34} />
  }

  const getimagenProducto = (params: Pick<Ratings, 'imagenProducto' | 'nombreProducto'>) => {
    const { imagenProducto } = params

    if (imagenProducto) {
      return <CustomAvatar src={imagenProducto} skin='light' size={34} />
    } else return <CustomAvatar skin='light' size={34} />
  }


  
  return (
    <>
      <Card>
        <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
          <DebouncedInput
            value={globalFilter ?? ''}
            onChange={value => setGlobalFilter(String(value))}
            placeholder='Buscar'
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

            <CustomTextField
              select
              className='is-[100px]'
              SelectProps={{ displayEmpty: true }}
              style={{ display: 'flex', alignItems: 'center' }}
              onChange={e => setReviewFilter(e.target.value === '' ? '' : String(e.target.value))} 
              value={reviewFilter}
            >
              <MenuItem value=''>Todos</MenuItem>
              <MenuItem value='5'>
                5&nbsp;&nbsp; <Icon className='tabler-star-filled' />
              </MenuItem>
              <MenuItem value='4'>
                4 &nbsp;&nbsp; <Icon className='tabler-star-filled' />
              </MenuItem>
              <MenuItem value='3'>
                3 &nbsp;&nbsp; <Icon className='tabler-star-filled' />
              </MenuItem>
              <MenuItem value='2'>
                2 &nbsp;&nbsp; <Icon className='tabler-star-filled' />
              </MenuItem>
              <MenuItem value='1'>
                1 &nbsp;&nbsp; <Icon className='tabler-star-filled' />
              </MenuItem>
            </CustomTextField>
            <Buttonexport data={data != null ? data : []} />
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
          rowsPerPageOptions={[10, 25, 50]}
          count={filteredData.length}
          rowsPerPage={table.getState().pagination.pageSize}
          page={table.getState().pagination.pageIndex}
          onPageChange={(event, newPage) => table.setPageIndex(newPage)}
          onRowsPerPageChange={event => table.setPageSize(parseInt(event.target.value, 10))}
        />
      </Card>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default TablaSatisfaccion
