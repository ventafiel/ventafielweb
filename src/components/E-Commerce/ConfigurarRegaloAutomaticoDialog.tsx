'use client'

// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

// Types
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'

type Props = {
  open: boolean
  onClose: () => void
  product: ProductosTypes2 | null
  onSave?: (amount: number) => void
}

const ConfigurarRegaloAutomaticoDialog = ({ open, onClose, product, onSave }: Props) => {
  const [minAmount, setMinAmount] = useState<string>('0')

  useEffect(() => {
    if (open) {
      if (product && product.montoRegalo != null) {
        setMinAmount(String(product.montoRegalo))
      } else {
        setMinAmount('0')
      }
    }
  }, [open, product])

  const handleGuardar = () => {
    if (onSave) {
      const numericAmount = Number(minAmount) || 0

      onSave(numericAmount)
    } else {
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle className='text-center text-xl font-semibold'>
        Configurar Regalo Automatico
      </DialogTitle>
      <DialogContent sx={{ pt: 4 }}>
        <Box className='flex flex-col gap-4'>
          <div>
            <Typography variant='caption' color='text.secondary'>
              Producto
            </Typography>
            <TextField
              fullWidth
              margin='dense'
              value={product?.nombre ?? ''}
              disabled
            />
          </div>
          <div>
            <Typography variant='caption' color='text.secondary'>
              Monto minimo de compra para activar (RDS)
            </Typography>
            <TextField
              fullWidth
              margin='dense'
              value={minAmount}
              onChange={e => setMinAmount(e.target.value)}
            />
          </div>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 4, pb: 4 }}>
        <Button variant='contained' onClick={handleGuardar}>
          Guardar
        </Button>
        <Button variant='outlined' color='secondary' onClick={onClose}>
          Cancelar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ConfigurarRegaloAutomaticoDialog

