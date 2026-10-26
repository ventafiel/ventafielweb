'use client'

import { useEffect, useMemo, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'

import CustomAvatar from '@/@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'

import type { PresentacionCalendarDTO } from '@/libs/CRMApi/PresentacionesCalendarApi'
import { getPhaseHexColor, getProductColor, type SupervidorNegociacionDTO } from './SupervisionNegociacionesTable'

type Props = {
  open: boolean
  onClose: () => void
  titulo: string
  presentaciones: PresentacionCalendarDTO[]
  deals: SupervidorNegociacionDTO[]
}

const formatDate = (value?: string) => {
  if (!value) return '-'

  const d = new Date(value)

  return isNaN(d.getTime()) ? '-' : d.toLocaleString('es-DO')
}

const formatUSD = (value: number) =>
  `$${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

const PresentacionesProyeccionDialog = ({ open, onClose, titulo, presentaciones, deals }: Props) => {
  const productByDealId = useMemo(
    () => new Map<number, string>(deals.map(d => [d.number, d.product])),
    [deals]
  )

  const phaseByDealId = useMemo(
    () => new Map<number, string>(deals.map(d => [d.number, d.phase])),
    [deals]
  )

  const [filterVendedor, setFilterVendedor] = useState<string>('')
  const [filterEtapa, setFilterEtapa] = useState<string>('')
  const [filterProducto, setFilterProducto] = useState<string>('')

  useEffect(() => {
    if (open) {
      setFilterVendedor('')
      setFilterEtapa('')
      setFilterProducto('')
    }
  }, [open, titulo])

  const vendedorOptions = useMemo(
    () => Array.from(new Set(presentaciones.map(p => p.SellerName).filter(Boolean))).sort() as string[],
    [presentaciones]
  )

  const etapaOptions = useMemo(() => {
    const fromDeals = presentaciones
      .map(p => (p.DealsId != null ? phaseByDealId.get(p.DealsId) : undefined))
      .filter((v): v is string => Boolean(v))

    return Array.from(new Set(fromDeals)).sort()
  }, [presentaciones, phaseByDealId])

  const productoOptions = useMemo(() => {
    const fromDeals = presentaciones
      .map(p => (p.DealsId != null ? productByDealId.get(p.DealsId) : undefined))
      .filter((v): v is string => Boolean(v))

    return Array.from(new Set(fromDeals)).sort()
  }, [presentaciones, productByDealId])

  const presentacionesFiltradas = useMemo(
    () =>
      presentaciones.filter(p => {
        if (filterVendedor && p.SellerName !== filterVendedor) return false

        const phase = p.DealsId != null ? phaseByDealId.get(p.DealsId) : undefined
        const product = p.DealsId != null ? productByDealId.get(p.DealsId) : undefined

        if (filterEtapa && phase !== filterEtapa) return false
        if (filterProducto && product !== filterProducto) return false

        return true
      }),
    [presentaciones, filterVendedor, filterEtapa, filterProducto, phaseByDealId, productByDealId]
  )

  const totalMonto = presentacionesFiltradas.reduce(
    (acc, p) => acc + (Number(p.QuantityA) > 0 ? Number(p.QuantityA) : 0),
    0
  )

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='lg'
      PaperProps={{
        sx: {
          position: 'fixed',
          right: 0,
          top: 0,
          margin: 0,
          width: '50%',
          maxWidth: '50%',
          height: '100%',
          borderRadius: 0,
          maxHeight: '100%'
        }
      }}
    >
      <DialogTitle className='flex flex-col gap-3'>
        <div className='flex justify-between items-center'>
          <div className='flex flex-col gap-1'>
            <Typography variant='h5' sx={{ fontWeight: 700 }}>
              Detalle de Presentaciones — {titulo}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {presentacionesFiltradas.length} negociaciones · {formatUSD(totalMonto)}
            </Typography>
          </div>
          <IconButton onClick={onClose} size='small'>
            <i className='tabler-x' />
          </IconButton>
        </div>
        <div className='flex gap-3 flex-wrap'>
          <CustomTextField
            select
            size='small'
            label='Vendedor'
            value={filterVendedor}
            onChange={e => setFilterVendedor(e.target.value)}
            className='flex-1'
            SelectProps={{ displayEmpty: true }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value=''>Todos</MenuItem>
            {vendedorOptions.map(v => (
              <MenuItem key={v} value={v}>
                {v}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            select
            size='small'
            label='Etapa'
            value={filterEtapa}
            onChange={e => setFilterEtapa(e.target.value)}
            className='flex-1'
            SelectProps={{ displayEmpty: true }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value=''>Todas</MenuItem>
            {etapaOptions.map(p => (
              <MenuItem key={p} value={p}>
                {p}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            select
            size='small'
            label='Producto'
            value={filterProducto}
            onChange={e => setFilterProducto(e.target.value)}
            className='flex-1'
            SelectProps={{ displayEmpty: true }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value=''>Todos</MenuItem>
            {productoOptions.map(p => (
              <MenuItem key={p} value={p}>
                {p}
              </MenuItem>
            ))}
          </CustomTextField>
        </div>
      </DialogTitle>

      <DialogContent>
        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th className='text-left'>No.</th>
                <th className='text-left'>Descripción</th>
                <th className='text-left'>Vendedor</th>
                <th className='text-center'>Etapa</th>
                <th className='text-center'>Producto</th>
                <th className='text-center'>Cantidad</th>
                <th className='text-right'>Monto</th>
                <th className='text-left'>Fecha creación</th>
              </tr>
            </thead>
            <tbody>
              {presentacionesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={8} className='text-center p-10 text-muted'>
                    No hay presentaciones en este período
                  </td>
                </tr>
              ) : (
                presentacionesFiltradas.map((p, i) => {
                  const product = p.DealsId != null ? productByDealId.get(p.DealsId) : undefined
                  const phase = p.DealsId != null ? phaseByDealId.get(p.DealsId) : undefined

                  return (
                    <tr key={`${p.ContactCode}-${i}`}>
                      <td className='text-left'>{p.ContactCode || p.DealsId || '-'}</td>
                      <td
                        className='text-left'
                        style={{
                          maxWidth: '260px',
                          wordBreak: 'break-word',
                          whiteSpace: 'normal',
                          overflowWrap: 'break-word'
                        }}
                      >
                        {p.CompanyName || p.NameDeals || p.Description || '-'}
                      </td>
                      <td className='text-left'>
                        <div className='flex items-center gap-2'>
                          <CustomAvatar src={p.SellerImage} size={28} />
                          <span>{p.SellerName || p.SupportSellerId || '-'}</span>
                        </div>
                      </td>
                      <td className='text-center'>
                        {phase ? (
                          <Chip
                            label={phase}
                            size='small'
                            style={{
                              backgroundColor: getPhaseHexColor(phase),
                              color: '#fff',
                              fontWeight: 500
                            }}
                          />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className='text-center'>
                        {product ? (
                          <Chip
                            label={product}
                            color={getProductColor(product)}
                            variant='tonal'
                            size='small'
                          />
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className='text-center'>{p.Quantity || '-'}</td>
                      <td className='text-right'>{Number(p.QuantityA) > 0 ? p.QuantityA : '-'}</td>
                      <td className='text-left'>{formatDate(p.CreatedAt)}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </DialogContent>

      <DialogActions className='p-4'>
        <Button onClick={onClose} variant='contained' color='primary'>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PresentacionesProyeccionDialog
