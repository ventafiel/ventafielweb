'use client'

// React Imports
import { useMemo, useState } from 'react'

// // Next Imports
// import Link from 'next/link'
// import { useParams } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

// import Chip from '@mui/material/Chip'
import Checkbox from '@mui/material/Checkbox'

// import IconButton from '@mui/material/IconButton'

// Third-party Imports
//import classnames from 'classnames'
import { createColumnHelper } from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// import type { Locale } from '@configs/i18n'

//import TableFilters from './TableFilters'
//import AddUserDrawer from './AddUserDrawer'
// import OptionMenu from '@core/components/option-menu'

// import CustomAvatar from '@core/components/mui/Avatar'

// // Util Imports
// import { getInitials } from '@/utils/getInitials'

// Style Imports

// import { filtersTicketsMain } from '@/components/Tickets/TicketsMainTable/TicketsMainFilters/filtersTicketsMain'
// import fil
import { CardContent, Grid } from '@mui/material'
import FiltroVerificacionDeTickets from './FiltroDeVerificacionDeTickets/FiltroVerificacionDeTickets'
import DialogValidarTicket from '@/components/Tickets/VerificacionDeTickets/DialogValidarTicket'

// import CardsGanadoresSorteo from './cardsGanadoresSorteo'
// import FiltersGanadoresSorteo from './filtersGamdoresSorteo'
// import Table from '@mui/material/Table'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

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

const TablaVerificacionDeTickets = ({ FiltersCall }: { tableData: any[]; FiltersCall?: any }) => {
  const params = useParams()

  // // States
  const [modalOpen, setModalOpen] = useState(false)

  // Hooks
  // const { lang: locale } = useParams()

  useMemo<ColumnDef<Tickets, any>[]>(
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
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.empresa,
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
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.cliente,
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
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.busqueda,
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
            {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.titulo}
          </Typography>
        </CardContent>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <FiltroVerificacionDeTickets FilterData={FiltersTickectsMain} />
        </CardContent>
        <CardContent className='flex justify-between'>
          <Button variant='contained' size='medium'>
            {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.busqueda}
          </Button>

          <Button
            variant='contained'
            size='medium'
            onClick={() => {
              setModalOpen(true)
            }}
          >
            {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.validarTicket}
          </Button>

          <Button
            variant='contained'
            size='medium'
            onClick={() => {
              setModalOpen(true)
            }}
          >
            {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.validarTicket}
          </Button>
        </CardContent>
      </Card>
      <DialogValidarTicket open={modalOpen} setOpen={setModalOpen} />
      {/* <AddUserDrawer open={addUserOpen} handleClose={() => setAddUserOpen(!addUserOpen)} /> */}
    </>
  )
}

export default TablaVerificacionDeTickets
