import React, { useState, useEffect } from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, RadioGroup, FormControlLabel, Radio, Stack, Typography } from '@mui/material'
import type { ThemeColor } from '@/@core/types'

interface StatusDialogProps {
  open: boolean
  currentStatus?: number
  onClose: () => void
  onSave: (statusId: number) => void
}

// reuse same mapping from Complaints component
const invoiceStatusObj: { [key: number]: { label: String; color: ThemeColor; icon: string } } = {
  1: { label: 'Nuevo', color: 'info', icon: 'tabler-arrow-down' },
  2: { label: 'En Proceso', color: 'warning', icon: 'tabler-send-2' },
  3: { label: 'Resuelto', color: 'success', icon: 'tabler-check' }
}

const StatusDialog: React.FC<StatusDialogProps> = ({ open, currentStatus = 1, onClose, onSave }) => {
  const [selected, setSelected] = useState<number>(currentStatus)

  useEffect(() => {
    setSelected(currentStatus)
  }, [currentStatus])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelected(parseInt(event.target.value, 10))
  }

  const handleSave = () => {
    onSave(selected)
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Cambiar estado</DialogTitle>
      <DialogContent>
        <Stack spacing={1}>
          <Typography variant="body2">Seleccione el nuevo estado:</Typography>
          <RadioGroup value={selected.toString()} onChange={handleChange}>
            {Object.entries(invoiceStatusObj).map(([key, obj]) => (
              <FormControlLabel
                key={key}
                value={key}
                control={<Radio />}
                label={obj.label as string}
              />
            ))}
          </RadioGroup>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Cancelar
        </Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default StatusDialog
