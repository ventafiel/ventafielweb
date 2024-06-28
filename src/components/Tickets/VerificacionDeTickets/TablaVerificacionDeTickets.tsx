'use client'

// React Imports
import { useEffect, useState, useMemo } from 'react'

// // Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
//import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Chip from '@mui/material/Chip'
import Checkbox from '@mui/material/Checkbox'

// import IconButton from '@mui/material/IconButton'

// import { styled } from '@mui/material/styles'
//import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'
//import MenuItem from '@mui/material/MenuItem'

// import Grid from '@mui/material/Grid'

// Third-party Imports
//import classnames from 'classnames'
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
import { CardContent } from '@mui/material'
import FiltroVerificacionDeTickets from './FiltroDeVerificacionDeTickets/FiltroVerificacionDeTickets'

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
  empresa: string
  cliente: string
  busqueda: string
}

const columnHelper = createColumnHelper<Tickets>()

const TablaVerificacionDeTickets = ({ tableData, FiltersCall }: { tableData: any[]; FiltersCall?: any }) => {
  // // States

  // const [addUserOpen, setAddUserOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [data, setData] = useState(...[tableData])
  const [globalFilter, setGlobalFilter] = useState('')

  // Hooks
  // const { lang: locale } = useParams()
  useEffect(() => {
    setData(...[tableData])
  }, [tableData])

  const columns = useMemo<ColumnDef<Tickets, any>[]>(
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
      columnHelper.accessor('empresa', {
        header: 'Empresa',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.empresa}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cliente', {
        header: 'Cliente',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.cliente}
              </Typography>
              {/* <Typography variant='body2'>{row.original.username}</Typography> */}
            </div>
          </div>
        )
      }),
      columnHelper.accessor('busqueda', {
        header: 'Busqueda',
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            {/* {getAvatar({ avatar: row.original.avatar, fullName: row.original.fullName })} */}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.busqueda}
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
    initDate: Date,
    endDate: Date,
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
      initDate,
      endDate,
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
      <Card>
        <CardContent>
          <Typography
            variant='h4' // Cambia el tamaño de la letra a un tamaño grande (h4)
            color='text.primary'
          >
            Verificacion de Tickets
          </Typography>
        </CardContent>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <FiltroVerificacionDeTickets FilterData={FiltersTickectsMain} />
        </CardContent>
        <CardContent>
          <Button variant='contained' size='medium'>
            Buscar
          </Button>
        </CardContent>
      </Card>
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default TablaVerificacionDeTickets
