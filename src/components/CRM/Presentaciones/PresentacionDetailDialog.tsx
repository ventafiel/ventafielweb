'use client'

import { useState, useEffect } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'

import { GetPresentationsDetails } from '@/libs/CRMApi/PresentacionesRequestApi'
import tableStyles from '@core/styles/table.module.css'

const months = [
  { index: 1, label: 'Enero' },
  { index: 2, label: 'Febrero' },
  { index: 3, label: 'Marzo' },
  { index: 4, label: 'Abril' },
  { index: 5, label: 'Mayo' },
  { index: 6, label: 'Junio' },
  { index: 7, label: 'Julio' },
  { index: 8, label: 'Agosto' },
  { index: 9, label: 'Septiembre' },
  { index: 10, label: 'Octubre' },
  { index: 11, label: 'Noviembre' },
  { index: 12, label: 'Diciembre' }
]

type Props = {
  open: boolean
  onClose: () => void
  sellerId: string
  sellerName?: string
  year: number
  month: number
  currentUserId?: number
}

const PresentacionDetailDialog = ({ open, onClose, sellerId, sellerName, year, month, currentUserId = 0 }: Props) => {
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<any[]>([])

  const monthLabel = months.find(m => m.index === month)?.label || ''

  useEffect(() => {
    if (open) fetchDetails()
  }, [open, sellerId, year, month, currentUserId])

  const fetchDetails = async () => {
    try {
      setLoading(true)
      
      const json = await GetPresentationsDetails({
        year,
        month,
        sellerId,
        currentUserId
      })

      setItems(Array.isArray(json) ? json : [])
    } catch (error) {
      console.error('Error fetching presentation details:', error)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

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
        <Typography variant='h6'>Detalle de la presentacion</Typography>
        <IconButton onClick={onClose} size='small'>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      
      <DialogContent>
        <div className='flex gap-4 mb-6 mt-4'>
          <TextField
            label='Agente de ventas'
            value={sellerName?.split(' - ')[0] || ''}
            disabled
            className='flex-1'
          />
          <TextField
            label='Mes'
            value={monthLabel}
            disabled
            className='flex-1'
          />
        </div>

        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th className='text-left'>No.</th>
                <th className='text-left'>Descripcion</th>
                <th className='text-center'>Cantidad</th>
                <th className='text-right'>Monto</th>
                <th className='text-left'>Fecha de creacion</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className='text-center p-10'>
                    <CircularProgress size={24} />
                    <Typography className='mt-2'>Cargando detalles...</Typography>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className='text-center p-10 text-muted'>
                    No hay información disponible para este periodo
                  </td>
                </tr>
              ) : (
                items.map((it: any, i: number) => (
                  <tr key={i}>
                    <td className='text-left'>{it.ContactCode || it.DealsId || it.id || '-'}</td>
                    <td
                      className='text-left'
                      style={{
                        maxWidth: '300px',
                        wordBreak: 'break-word',
                        whiteSpace: 'normal',
                        overflowWrap: 'break-word'
                      }}
                    >
                      {it.CompanyName || it.NameDeals || it.Description || it.Descripcion || '-'}
                    </td>
                    <td className='text-center'>{it.Quantity || it.Cantidad || '-'}</td>
                      <td className='text-right'>{Number(it.QuantityA) > 0 ? it.QuantityA : '-'}</td>
                    <td className='text-left'>
                      {it.CreatedAt
                        ? new Date(it.CreatedAt).toLocaleString('es-Es')
                        : it.FechaCreacion
                        ? new Date(it.FechaCreacion).toLocaleString('es-Es')
                        : '-'}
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

export default PresentacionDetailDialog
