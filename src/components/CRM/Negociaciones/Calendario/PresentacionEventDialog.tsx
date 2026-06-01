'use client'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import CustomAvatar from '@/@core/components/mui/Avatar'
import type { PresentacionCalendarDTO } from '@/libs/CRMApi/PresentacionesCalendarApi'

type Props = {
  open: boolean
  onClose: () => void
  presentacion: PresentacionCalendarDTO | null
}

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <Typography variant='caption' color='text.secondary'>
      {label}
    </Typography>
    <Typography className='font-medium' color='text.primary'>
      {value}
    </Typography>
  </div>
)

const PresentacionEventDialog = ({ open, onClose, presentacion }: Props) => {
  if (!presentacion) return null

  const createdAt = presentacion.CreatedAt && !isNaN(new Date(presentacion.CreatedAt).getTime())
    ? new Date(presentacion.CreatedAt).toLocaleString('es')
    : '-'

  const cliente = presentacion.ContactName || presentacion.CompanyName || '-'
  const vendedor = presentacion.SellerName || presentacion.SupportSellerId || '-'

  const descripcion =
    presentacion.CompanyName ||
    presentacion.NameDeals ||
    presentacion.Description ||
    ''

  const amount = Number(presentacion.QuantityA ?? 0)

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Presentación #{presentacion.ContactCode || '-'}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Field label='Cliente / Prospecto' value={cliente} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field label='Fecha de creación' value={createdAt} />
          </Grid>

          <Grid item xs={6} sm={3}>
            <Field label='Cantidad' value={presentacion.Quantity || '-'} />
          </Grid>
          <Grid item xs={6} sm={3}>
            <Field
              label='Monto'
              value={amount === 0 ? '-' : `$${amount.toLocaleString()}`}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Field
              label='DealsId'
              value={presentacion.DealsId ?? 'Sin negociación enlazada'}
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant='caption' color='text.secondary'>
              Vendedor
            </Typography>
            <div className='flex items-center gap-2 mt-1'>
              {presentacion.SellerImage ? (
                <CustomAvatar src={presentacion.SellerImage} size={34} />
              ) : null}
              <Typography className='font-medium' color='text.primary'>
                {vendedor}
              </Typography>
            </div>
          </Grid>

          {descripcion && (
            <Grid item xs={12}>
              <Typography variant='caption' color='text.secondary'>
                Descripción
              </Typography>
              <Typography
                className='font-medium'
                color='text.primary'
                sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
              >
                {descripcion}
              </Typography>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default PresentacionEventDialog
