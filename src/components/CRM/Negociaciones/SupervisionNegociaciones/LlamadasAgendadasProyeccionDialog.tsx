'use client'

import { useEffect, useMemo, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'

import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'

import type { LlamadaAgendadaDTO } from '@/libs/CRMApi/LlamadasAgendadasCalendarApi'

type Props = {
  open: boolean
  onClose: () => void
  titulo: string
  llamadas: LlamadaAgendadaDTO[]
}

const formatDate = (value?: string) => {
  if (!value) return '-'

  const d = new Date(value)

  return isNaN(d.getTime()) ? '-' : d.toLocaleString('es-DO')
}

const LlamadasAgendadasProyeccionDialog = ({ open, onClose, titulo, llamadas }: Props) => {
  const [filterVendedor, setFilterVendedor] = useState<string>('')

  useEffect(() => {
    if (open) setFilterVendedor('')
  }, [open, titulo])

  const vendedorOptions = useMemo(
    () => Array.from(new Set(llamadas.map(l => l.SupportSellerId).filter(Boolean))).sort() as string[],
    [llamadas]
  )

  const llamadasFiltradas = useMemo(
    () => llamadas.filter(l => !filterVendedor || l.SupportSellerId === filterVendedor),
    [llamadas, filterVendedor]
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
              Detalle de Llamadas Agendadas — {titulo}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {llamadasFiltradas.length} llamadas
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
            sx={{ minWidth: 220 }}
          >
            <MenuItem value=''>Todos</MenuItem>
            {vendedorOptions.map(v => (
              <MenuItem key={v} value={v}>
                {v}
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
                <th className='text-left'>Negociación</th>
                <th className='text-left'>Descripción</th>
                <th className='text-left'>Conclusión</th>
                <th className='text-left'>Vendedor</th>
                <th className='text-left'>Fecha agendada</th>
              </tr>
            </thead>
            <tbody>
              {llamadasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className='text-center p-10 text-muted'>
                    No hay llamadas agendadas en este período
                  </td>
                </tr>
              ) : (
                llamadasFiltradas.map((l, i) => (
                  <tr key={`${l.Id ?? l.ContactCode}-${i}`}>
                    <td className='text-left'>{l.ContactCode || l.Id || '-'}</td>
                    <td
                      className='text-left'
                      style={{
                        maxWidth: '240px',
                        wordBreak: 'break-word',
                        whiteSpace: 'normal',
                        overflowWrap: 'break-word'
                      }}
                    >
                      {l.CompanyName || '-'}
                    </td>
                    <td
                      className='text-left'
                      style={{
                        maxWidth: '240px',
                        wordBreak: 'break-word',
                        whiteSpace: 'normal',
                        overflowWrap: 'break-word'
                      }}
                    >
                      {l.ContactName || '-'}
                    </td>
                    <td
                      className='text-left'
                      style={{
                        maxWidth: '260px',
                        wordBreak: 'break-word',
                        whiteSpace: 'normal',
                        overflowWrap: 'break-word'
                      }}
                    >
                      {l.Conclusion || '-'}
                    </td>
                    <td className='text-left'>{l.SupportSellerId || '-'}</td>
                    <td className='text-left'>{formatDate(l.StarDate)}</td>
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

export default LlamadasAgendadasProyeccionDialog
