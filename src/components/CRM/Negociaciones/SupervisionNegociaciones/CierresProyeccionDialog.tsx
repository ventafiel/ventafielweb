'use client'

import { useMemo, useState, useEffect } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'

import CustomTextField from '@core/components/mui/TextField'

import CustomAvatar from '@/@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'
import tableStyles from '@core/styles/table.module.css'

import {
  getPhaseHexColor,
  getProductColor,
  type SupervidorNegociacionDTO
} from './SupervisionNegociacionesTable'

type Props = {
  open: boolean
  onClose: () => void
  titulo: string
  cierres: SupervidorNegociacionDTO[]
  buildDealActions?: (deal: SupervidorNegociacionDTO) => any[]
}

const formatDate = (value?: string | null) => {
  if (!value) return '-'

  const d = new Date(value)

  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('es-DO')
}

const formatUSD = (value: number) =>
  `$${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

const CierresProyeccionDialog = ({ open, onClose, titulo, cierres, buildDealActions }: Props) => {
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
    () => Array.from(new Set(cierres.map(c => c.sellerName).filter(Boolean))).sort(),
    [cierres]
  )

  const etapaOptions = useMemo(
    () => Array.from(new Set(cierres.map(c => c.phase).filter(Boolean))).sort(),
    [cierres]
  )

  const productoOptions = useMemo(
    () => Array.from(new Set(cierres.map(c => c.product).filter(Boolean))).sort(),
    [cierres]
  )

  const cierresFiltrados = useMemo(
    () =>
      cierres.filter(c => {
        if (filterVendedor && c.sellerName !== filterVendedor) return false
        if (filterEtapa && c.phase !== filterEtapa) return false
        if (filterProducto && c.product !== filterProducto) return false

        return true
      }),
    [cierres, filterVendedor, filterEtapa, filterProducto]
  )

  const totalMonto = cierresFiltrados.reduce((acc, c) => acc + Number(c.amount ?? 0), 0)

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
              Detalle de Cierres — {titulo}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {cierresFiltrados.length} negociaciones · {formatUSD(totalMonto)}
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
                {buildDealActions ? <th className='text-center'>Acciones</th> : null}
                <th className='text-left'>No.</th>
                <th className='text-left'>Cliente / Prospecto</th>
                <th className='text-center'>Etapa</th>
                <th className='text-center'>Producto</th>
                <th className='text-right'>Monto</th>
                <th className='text-left'>Fecha cierre</th>
                <th className='text-left'>Vendedor</th>
              </tr>
            </thead>
            <tbody>
              {cierresFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={buildDealActions ? 8 : 7} className='text-center p-10 text-muted'>
                    No hay cierres en este período
                  </td>
                </tr>
              ) : (
                cierresFiltrados.map(c => (
                  <tr key={c.number}>
                    {buildDealActions ? (
                      <td className='text-center'>
                        <OptionMenu
                          iconClassName='text-[22px] text-textSecondary'
                          disablePortal={false}
                          options={buildDealActions(c)}
                        />
                      </td>
                    ) : null}
                    <td className='text-left'>{c.number}</td>
                    <td
                      className='text-left'
                      style={{
                        maxWidth: '220px',
                        wordBreak: 'break-word',
                        whiteSpace: 'normal',
                        overflowWrap: 'break-word'
                      }}
                    >
                      {c.clientProspectName || '-'}
                    </td>
                    <td className='text-center'>
                      {c.phase ? (
                        <Chip
                          label={c.phase}
                          size='small'
                          style={{
                            backgroundColor: getPhaseHexColor(c.phase),
                            color: '#fff',
                            fontWeight: 500
                          }}
                        />
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className='text-center'>
                      {c.product ? (
                        <Chip
                          label={c.product}
                          color={getProductColor(c.product)}
                          variant='tonal'
                          size='small'
                        />
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className='text-right'>{formatUSD(Number(c.amount ?? 0))}</td>
                    <td className='text-left'>{formatDate(c.closeDate)}</td>
                    <td className='text-left'>
                      <div className='flex items-center gap-2'>
                        <CustomAvatar src={c.sellerPhoto} size={28} />
                        <span>{c.sellerName || '-'}</span>
                      </div>
                    </td>
                  </tr>
                ))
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

export default CierresProyeccionDialog
