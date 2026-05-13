'use client'

import { useMemo, useState } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { Box, Chip, Grid, Link } from '@mui/material'

import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import CustomAvatar from '@core/components/mui/Avatar'
import Buttonexport from '@/components/utils/Buttonexport'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

import tableStyles from '@core/styles/table.module.css'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

type DeliveryOrderRow = {
  orden: string
  hora: string
  cliente: string
  metodoUltimos: string
  total: number
  estado: string
}

type Props = {
  deliveryName: string
  imageUrl?: string
  onBack: () => void
}

const mockOrders: DeliveryOrderRow[] = [
  { orden: '#852', hora: '10:21', cliente: 'CRISTINE EASOM', metodoUltimos: '2356', total: 380, estado: 'Entregada' },
  { orden: '#853', hora: '11:05', cliente: 'JAMAL WHITAKER', metodoUltimos: '4821', total: 295, estado: 'Entregada' },
  { orden: '#854', hora: '12:47', cliente: 'LENA HOFSTADTER', metodoUltimos: '7392', total: 410, estado: 'Entregada' },
  { orden: '#855', hora: '09:33', cliente: 'OSCAR DELANEY', metodoUltimos: '6645', total: 150, estado: 'Entregada' },
  { orden: '#856', hora: '14:18', cliente: 'PRIYA NAMBIAR', metodoUltimos: '9017', total: 620, estado: 'Entregada' },
  { orden: '#857', hora: '16:02', cliente: 'MARCUS LI', metodoUltimos: '1109', total: 530, estado: 'Entregada' }
]

const columnHelper = createColumnHelper<DeliveryOrderRow>()

const DeliveryOrders = ({ deliveryName, imageUrl, onBack }: Props) => {
  const [data] = useState<DeliveryOrderRow[]>(mockOrders)

  const ordenesEntregadas = data.length + 50
  const ventasTotales = data.reduce((sum, row) => sum + row.total, 0) + 0

  const columns = useMemo<ColumnDef<DeliveryOrderRow, any>[]>(
    () => [
      columnHelper.accessor('orden', {
        header: 'ORDEN',
        cell: ({ row }) => (
          <Typography color='primary.main' className='font-medium'>
            {row.original.orden}
          </Typography>
        )
      }),
      columnHelper.accessor('hora', {
        header: 'HORA',
        cell: ({ row }) => <Typography color='text.primary'>{row.original.hora}</Typography>
      }),
      columnHelper.accessor('cliente', {
        header: 'CLIENTE',
        cell: ({ row }) => <Typography color='text.primary'>{row.original.cliente}</Typography>
      }),
      columnHelper.accessor('metodoUltimos', {
        header: 'METODO',
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <i className='tabler-credit-card text-xl' style={{ color: '#FF9F43' }} />
            <Typography color='text.primary'>...{row.original.metodoUltimos}</Typography>
          </div>
        )
      }),
      columnHelper.accessor('total', {
        header: 'TOTAL',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            ${row.original.total}
          </Typography>
        )
      }),
      columnHelper.accessor('estado', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Chip label={row.original.estado} color='success' size='small' variant='tonal' />
        )
      })
    ],
    []
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  })

  const formattedDate = new Date().toLocaleDateString('es-DO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex justify-end'>
        <Link
          component='button'
          onClick={onBack}
          underline='hover'
          color='error'
          className='font-medium'
        >
          Volver a la lista
        </Link>
      </div>

      <Grid container spacing={4}>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent className='flex items-center gap-4'>
              <CustomAvatar skin='light' color='success' variant='rounded' size={48}>
                <i className='tabler-check text-2xl' />
              </CustomAvatar>
              <div className='flex flex-col'>
                <Typography variant='body2' color='text.secondary'>
                  Ordenes entregadas
                </Typography>
                <Typography variant='h5' color='text.primary'>
                  {ordenesEntregadas}
                </Typography>
              </div>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent className='flex items-center gap-4'>
              <CustomAvatar skin='light' color='success' variant='rounded' size={48}>
                <i className='tabler-currency-dollar text-2xl' />
              </CustomAvatar>
              <div className='flex flex-col'>
                <Typography variant='body2' color='text.secondary'>
                  Ventas totales
                </Typography>
                <Typography variant='h5' color='text.primary'>
                  ${ventasTotales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </div>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent className='flex justify-between flex-wrap items-center gap-4'>
          <Box className='flex items-center gap-4'>
            {imageUrl ? (
              <CustomAvatar src={imageUrl} skin='light' size={42} />
            ) : (
              <CustomAvatar skin='light' size={42} />
            )}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>
                Ordenes entregadas por {deliveryName}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                Sucursal Centro · Hoy {formattedDate}
              </Typography>
            </div>
          </Box>
          <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ORDENES}>
            <Buttonexport data={data} />
          </AccionPermisoWrapper>
        </CardContent>

        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <div
                          className={classnames({
                            'flex items-center': header.column.getIsSorted(),
                            'cursor-pointer select-none': header.column.getCanSort()
                          })}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

export default DeliveryOrders
