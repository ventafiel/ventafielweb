'use client'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'

import tableStyles from '@core/styles/table.module.css'

import type { PresentacionCalendarDTO } from '@/libs/CRMApi/PresentacionesCalendarApi'

type Props = {
  open: boolean
  onClose: () => void
  titulo: string
  presentaciones: PresentacionCalendarDTO[]
}

const formatDate = (value?: string) => {
  if (!value) return '-'

  const d = new Date(value)

  return isNaN(d.getTime()) ? '-' : d.toLocaleString('es-DO')
}

const PresentacionesProyeccionDialog = ({ open, onClose, titulo, presentaciones }: Props) => {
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
          width: '40%',
          maxWidth: '40%',
          height: '100%',
          borderRadius: 0,
          maxHeight: '100%'
        }
      }}
    >
      <DialogTitle className='flex justify-between items-center'>
        <Typography variant='h6'>Detalle de Presentaciones — {titulo}</Typography>
        <IconButton onClick={onClose} size='small'>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <div className='flex gap-4 mb-6 mt-4'>
          <TextField label='Período' value={titulo} disabled className='flex-1' />
          <TextField
            label='Cantidad de presentaciones'
            value={presentaciones.length}
            disabled
            className='flex-1'
          />
        </div>

        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th className='text-left'>No.</th>
                <th className='text-left'>Descripción</th>
                <th className='text-left'>Vendedor</th>
                <th className='text-center'>Cantidad</th>
                <th className='text-right'>Monto</th>
                <th className='text-left'>Fecha creación</th>
              </tr>
            </thead>
            <tbody>
              {presentaciones.length === 0 ? (
                <tr>
                  <td colSpan={6} className='text-center p-10 text-muted'>
                    No hay presentaciones en este período
                  </td>
                </tr>
              ) : (
                presentaciones.map((p, i) => (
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
                    <td className='text-left'>{p.SellerName || p.SupportSellerId || '-'}</td>
                    <td className='text-center'>{p.Quantity || '-'}</td>
                    <td className='text-right'>{Number(p.QuantityA) > 0 ? p.QuantityA : '-'}</td>
                    <td className='text-left'>{formatDate(p.CreatedAt)}</td>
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

export default PresentacionesProyeccionDialog
