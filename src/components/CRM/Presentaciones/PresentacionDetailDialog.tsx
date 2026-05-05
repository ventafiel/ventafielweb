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

import { GetPresentationsDetails } from '@/libs/CRMApi/PresentacionesRequestApi'
import tableStyles from '@core/styles/table.module.css'

type Props = {
  open: boolean
  onClose: () => void
  sellerId: string
  sellerName?: string
  year: number
  month: number
}

const PresentacionDetailDialog = ({ open, onClose, sellerId, sellerName, year, month }: Props) => {
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<any[]>([])

  useEffect(() => {
    if (open) fetchDetails()
  }, [open, sellerId, year, month])

  const fetchDetails = async () => {
    try {
      setLoading(true)
      
      const json = await GetPresentationsDetails({
        year,
        month,
        sellerId,
        currentUserId: 0 // Should be the logged user ID if needed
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
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='md'>
      <DialogTitle className='flex justify-between items-center'>
        <Typography variant='h5'>Detalle de Presentaciones - {sellerName}</Typography>
        <IconButton onClick={onClose} size='small'>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      
      <DialogContent border-t>
        <div className='overflow-x-auto m-bs-4'>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th className='text-left'>ID</th>
                <th className='text-left'>Negociación</th>
                <th className='text-center'>Cantidad</th>
                <th className='text-center'>Monto</th>
                <th className='text-left'>Contacto</th>
                <th className='text-left'>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className='text-center p-10'>
                    <CircularProgress size={24} />
                    <Typography className='mt-2'>Cargando detalles...</Typography>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className='text-center p-10'>
                    No hay información disponible para este periodo
                  </td>
                </tr>
              ) : (
                items.map((it: any, i: number) => (
                  <tr key={i}>
                    <td>{it.DealsId || '-'}</td>
                    <td>{it.Negociacion || it.NameDeals || '-'}</td>
                    <td className='text-center'>{it.Quantity || '-'}</td>
                    <td className='text-center'>{it.Amount || '-'}</td>
                    <td>{it.ContactName || it.ClientName || '-'}</td>
                    <td>{it.CreatedAt ? new Date(it.CreatedAt).toLocaleDateString() : '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant='contained' color='primary'>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PresentacionDetailDialog
