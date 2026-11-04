'use client'

import { useEffect, useMemo, useState } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import { Box, Chip, CircularProgress, Link } from '@mui/material'

import classnames from 'classnames'
import { createColumnHelper, flexRender, getCoreRowModel, getFilteredRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import { GetDeliveryOrders } from '@/libs/ShoppingApi/OrdenesRequest'
import type { DeliveryOrder, PagedResponse, ReporteCierreFilters } from '@/types/apps/Shopping/ReporteCierre'

import tableStyles from '@core/styles/table.module.css'
import ReportPagination from './ReportPagination'

type Props = {
  empresaId: number
  deliveryId: number
  deliveryName: string
  imageUrl?: string
  sucursales: Array<{ empresaid: number | string; nombre: string }>
  filters: ReporteCierreFilters
  onBack: () => void
}

const columnHelper = createColumnHelper<DeliveryOrder>()

const formatDate = (value: string) => {
  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'No disponible'
    : date.toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' })
}

const formatAmount = (value: number) =>
  Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' })

const DeliveryOrders = ({ empresaId, deliveryId, deliveryName, imageUrl, sucursales, filters, onBack }: Props) => {
  const { anio, mes, dia, sucursalId } = filters
  const [data, setData] = useState<DeliveryOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [total, setTotal] = useState(0)
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const sucursalNamesById = useMemo(
    () => new Map(sucursales.map(sucursal => [Number(sucursal.empresaid), sucursal.nombre])),
    [sucursales]
  )

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await GetDeliveryOrders({
          empresaid: empresaId,
          deliveryId,
          pageNumber,
          pageSize,
          anio,
          mes,
          dia,
          sucursalId
        }) as PagedResponse<DeliveryOrder>

        setData(response.items)
        setTotal(response.total)
        setPageNumber(Math.max(1, Number(response.pageNumber) || 1))
        setPageSize(Math.min(1000, Math.max(1, Number(response.pageSize) || pageSize)))
      } catch (fetchError) {
        console.error('Error fetching delivery orders:', fetchError)
        setData([])
        setTotal(0)
        setError('No fue posible obtener las órdenes del delivery.')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [deliveryId, empresaId, anio, mes, dia, sucursalId, pageNumber, pageSize])

  const columns = useMemo<ColumnDef<DeliveryOrder, any>[]>(
    () => [
      columnHelper.accessor('ordenId', {
        header: 'ORDEN',
        cell: ({ row }) => <Typography color='primary.main' className='font-medium'>#{row.original.ordenId}</Typography>
      }),
      columnHelper.accessor('fecha', {
        header: 'FECHA',
        cell: ({ row }) => <Typography color='text.primary'>{formatDate(row.original.fecha)}</Typography>
      }),
      columnHelper.accessor('cliente', {
        header: 'CLIENTE',
        cell: ({ row }) => <Typography color='text.primary'>{row.original.cliente || 'Sin cliente'}</Typography>
      }),
      columnHelper.accessor('sucursalId', {
        header: 'SUCURSAL',
        cell: ({ row }) => (
          <Typography color='text.primary'>
            {row.original.sucursalId === null
              ? 'Sin sucursal'
              : sucursalNamesById.get(Number(row.original.sucursalId)) ?? 'Sucursal no disponible'}
          </Typography>
        )
      }),
      columnHelper.accessor('subtotal', {
        header: 'SUBTOTAL',
        cell: ({ row }) => <Typography color='text.primary'>{formatAmount(row.original.subtotal)}</Typography>
      }),
      columnHelper.accessor('total', {
        header: 'TOTAL',
        cell: ({ row }) => <Typography className='font-medium'>{formatAmount(row.original.total)}</Typography>
      }),
      columnHelper.accessor('nombreEstado', {
        header: 'ESTADO',
        cell: ({ row }) => (
          <Chip label={row.original.nombreEstado} color={row.original.statusId === 21 ? 'success' : 'warning'} size='small' variant='tonal' />
        )
      })
    ],
    [sucursalNamesById]
  )

  const table = useReactTable({
    data,
    columns,
    state: { pagination: { pageIndex: pageNumber - 1, pageSize } },
    initialState: { pagination: { pageSize: 10 } },
    manualPagination: true,
    filterFns: { fuzzy: () => true },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex justify-end'>
        <Link component='button' onClick={onBack} underline='hover' color='error' className='font-medium'>
          Volver a la lista
        </Link>
      </div>

      <Card>
        <CardContent className='flex justify-between flex-wrap items-center gap-4'>
          <Box className='flex items-center gap-4'>
            {imageUrl ? <CustomAvatar src={imageUrl} skin='light' size={42} /> : <CustomAvatar skin='light' size={42} />}
            <div className='flex flex-col'>
              <Typography color='text.primary' className='font-medium'>Órdenes asignadas a {deliveryName}</Typography>
              <Typography variant='body2' color='text.secondary'>{total} órdenes con los filtros seleccionados</Typography>
            </div>
          </Box>
          <div className='flex items-center gap-4'>
            <CustomTextField
              select
              value={pageSize}
              onChange={event => {
                const nextPageSize = Number(event.target.value)

                setPageSize(nextPageSize)
                setPageNumber(1)
                table.setPageIndex(0)
                table.setPageSize(nextPageSize)
              }}
              className='is-[70px]'
            >
              <MenuItem value='10'>10</MenuItem>
              <MenuItem value='25'>25</MenuItem>
              <MenuItem value='50'>50</MenuItem>
            </CustomTextField>
            <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_ORDENES}>
              <Buttonexport data={data} />
            </AccionPermisoWrapper>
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
            {loading ? (
              <tbody><tr><td colSpan={columns.length} className='text-center'><CircularProgress /></td></tr></tbody>
            ) : error ? (
              <tbody><tr><td colSpan={columns.length} className='text-center text-error'>{error}</td></tr></tbody>
            ) : data.length === 0 ? (
              <tbody><tr><td colSpan={columns.length} className='text-center'>No hay órdenes para los filtros seleccionados.</td></tr></tbody>
            ) : (
              <tbody>
                {table.getRowModel().rows.map(row => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>

        <ReportPagination
          currentRows={data.length}
          total={total}
          pageNumber={pageNumber}
          pageSize={pageSize}
          onChange={setPageNumber}
        />
      </Card>
    </div>
  )
}

export default DeliveryOrders
