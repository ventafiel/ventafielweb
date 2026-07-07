'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  createColumnHelper
} from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import tableStyles from '@core/styles/table.module.css'
import { TraduccionPages } from '@/utils/TraduccionPages'
import {
  listarTarjetahabientesOrden,
  obtenerOrdenTarjeta
} from '@/libs/CreditcLine/Cliente/TarjetasOrden'
import type { TarjetaOrden, TarjetaOrdenEstatus, TarjetahabienteOrden } from '@/types/apps/LineaDeCredito/Cliente/TarjetasOrden'
import { getEstatusLabel, getTipoConsumoLabel } from './constants'

type Props = {
  open: boolean
  ordenId: number | null
  estatusCatalog: TarjetaOrdenEstatus[]
  empresaNombre?: string
  onClose: () => void
}

const thColumnHelper = createColumnHelper<TarjetahabienteOrden>()

const noopFuzzyFilter: FilterFn<unknown> = () => true

const DialogVerSolicitudTarjeta = ({ open, ordenId, estatusCatalog, empresaNombre, onClose }: Props) => {
  const params = useParams()
  const [orden, setOrden] = useState<TarjetaOrden | null>(null)
  const [tarjetahabientes, setTarjetahabientes] = useState<TarjetahabienteOrden[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open || !ordenId) return

    const load = async () => {
      setLoading(true)

      try {
        const [ordenRes, thRes] = await Promise.all([
          obtenerOrdenTarjeta(ordenId),
          listarTarjetahabientesOrden(ordenId)
        ])

        setOrden(ordenRes)
        setTarjetahabientes(thRes || [])
      } catch {
        setOrden(null)
        setTarjetahabientes([])
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [open, ordenId])

  const estatusLabel = (id: number | null) => getEstatusLabel(id, estatusCatalog)

  const thColumns = useMemo(
    () => [
      thColumnHelper.accessor('nombre', {
        header: 'NOMBRE Y APELLIDO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.nombre}
          </Typography>
        )
      }),
      thColumnHelper.accessor('cedula', {
        header: 'CÉDULA',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.cedula}
          </Typography>
        )
      }),
      thColumnHelper.accessor('celular', {
        header: 'CELULAR',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.celular ?? '—'}
          </Typography>
        )
      }),
      thColumnHelper.accessor('correo', {
        header: 'CORREO',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.correo ?? '—'}
          </Typography>
        )
      }),
      thColumnHelper.accessor('placa', {
        header: 'PLACA',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.placa ?? '—'}
          </Typography>
        )
      }),
      thColumnHelper.accessor('km', {
        header: 'KM',
        cell: ({ row }) => (
          <Typography className='font-medium' color='text.primary'>
            {row.original.km ?? '—'}
          </Typography>
        )
      })
    ],
    []
  )

  const thTable = useReactTable({
    data: tarjetahabientes,
    columns: thColumns,
    filterFns: { fuzzy: noopFuzzyFilter },
    getCoreRowModel: getCoreRowModel()
  })

  return (
    <Dialog
      onClose={onClose}
      aria-labelledby='ver-solicitud-dialog'
      open={open}
      maxWidth='lg'
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          overflow: 'visible',
          maxHeight: 'calc(100% - 64px)'
        }
      }}
    >
      <DialogTitle
        id='ver-solicitud-dialog'
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
      >
        <Typography variant='h3' component='span'>
          Detalle solicitud #{ordenId}
        </Typography>
        <DialogCloseButton
          onClick={onClose}
          disableRipple
          sx={{ position: 'absolute', top: '8px', right: '8px' }}
        >
          <i className='tabler-x' />
        </DialogCloseButton>
      </DialogTitle>

      <DialogContent>
        {loading ? (
          <div className='flex justify-center p-8'>
            <CircularProgress disableShrink />
          </div>
        ) : orden ? (
          <>
            <CardContent>
              <Grid container spacing={6}>
                <Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Proveedor
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {empresaNombre ?? orden.empresaId}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Cantidad
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {orden.cantidad}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Tipo de consumo
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {getTipoConsumoLabel(orden.tipoConsumo)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Estatus
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {estatusLabel(orden.estatus)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Fecha solicitud
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {orden.createdAt?.split('T')[0] ?? '—'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Fecha aprobación
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {orden.fechaAprovacion?.split('T')[0] ?? '—'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} md={4} lg={4}>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    Fecha entrega
                  </Typography>
                  <Typography className='font-medium' color='text.primary'>
                    {orden.fechaEntrega?.split('T')[0] ?? '—'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>

            <Typography variant='h6' className='mbe-4 mli-6'>
              Información tarjetahabiente
            </Typography>

            <div className='overflow-x-auto mli-6 mbe-6'>
              <table className={tableStyles.table}>
                <thead>
                  {thTable.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map(header => (
                        <th key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {thTable.getRowModel().rows.length === 0 ? (
                    <tr>
                      <td colSpan={thColumns.length} className='text-center'>
                        No data
                      </td>
                    </tr>
                  ) : (
                    thTable.getRowModel().rows.map(row => (
                      <tr key={row.id}>
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <Typography color='error' className='text-center p-6'>
            No se pudo cargar la orden
          </Typography>
        )}

        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3, pb: 4 }}>
          <Button onClick={onClose} variant='tonal' color='secondary'>
            {TraduccionPages(params)!.CreditLine.Cliente.recargas.recargaAutomatica.opciones.Salir}
          </Button>
        </Grid>
      </DialogContent>
    </Dialog>
  )
}

export default DialogVerSolicitudTarjeta
