'use client'

// React Imports
import { useMemo, useState } from 'react'

// // Next Imports

// MUI Imports
import Card from '@mui/material/Card'

import Typography from '@mui/material/Typography'

import Checkbox from '@mui/material/Checkbox'

// Third-party Imports
//import classnames from 'classnames'
import { createColumnHelper } from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// import fil
import { CardContent } from '@mui/material'
import DialogValidarTicket from '@/components/Tickets/VerificacionDeTickets/DialogValidarTicket'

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

// Column Definitions
type Tickets = {
  empresa: string
  cliente: string
  busqueda: string
}

const columnHelper = createColumnHelper<Tickets>()

const TablaVerificacionDeTickets = ({}: {}) => {
  const params = useParams()

  // // States
  const [modalOpen, setModalOpen] = useState(false)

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
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.empresa}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('cliente', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.cliente,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.cliente}
              </Typography>
            </div>
          </div>
        )
      }),
      columnHelper.accessor('busqueda', {
        header: TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.busqueda,
        cell: ({ row }) => (
          <div className='flex items-center gap-4'>
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                {row.original.busqueda}
              </Typography>
            </div>
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  return (
    <>
      <Card>
        <CardContent>
          <Typography variant='h4' color='text.primary'>
            {TraduccionPages(params).Tickets.Verificacion_de_Tickets_Filtro.titulo}
          </Typography>
        </CardContent>
      </Card>
      <DialogValidarTicket open={modalOpen} setOpen={setModalOpen} />
    </>
  )
}

export default TablaVerificacionDeTickets
