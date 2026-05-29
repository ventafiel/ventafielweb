'use client'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'
import tableStyles from '@core/styles/table.module.css'

import type { CitaCalendarioDTO } from '@/libs/CRMApi/CalendarNegociacionesApi'
import type { SupervidorNegociacionDTO } from '@/components/CRM/Negociaciones/SupervisionNegociaciones/SupervisionNegociacionesTable'

type Props = {
  open: boolean
  onClose: () => void
  deal: SupervidorNegociacionDTO | null
  citas: CitaCalendarioDTO[]
}

const formatDate = (value?: string) => {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleDateString('es-DO')
}

const CitaDetailsDialog = ({ open, onClose, deal, citas }: Props) => {
  if (!deal) return null

  const totalAmount = citas.reduce((acc, c) => acc + Number(c.Amount ?? 0), 0)

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      sx={{
        '& .MuiDialog-container': {
          justifyContent: 'flex-end',
          alignItems: 'stretch'
        },
        '& .MuiDialog-paper': {
          width: 'min(1500px, 98vw)',
          margin: '16px',
          maxHeight: 'calc(100vh - 32px)',
          borderRadius: '10px'
        }
      }}
    >
      <DialogTitle className='flex items-center justify-between'>
        <Typography variant='h6'>Detalle de citas de la negociación</Typography>
        <IconButton size='small' onClick={onClose}>
          <i className='tabler-x text-lg' />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-3 mb-4'>
          <CustomTextField
            label='Cliente / Prospecto'
            value={deal.clientProspectName ?? '-'}
            InputProps={{ readOnly: true }}
            fullWidth
          />
          <CustomTextField
            label='Vendedor'
            value={deal.sellerName ?? '-'}
            InputProps={{ readOnly: true }}
            fullWidth
          />
          <CustomTextField
            label='Cantidad de citas'
            value={citas.length}
            InputProps={{ readOnly: true }}
            fullWidth
          />
          <CustomTextField
            label='Suma de montos'
            value={totalAmount.toLocaleString()}
            InputProps={{ readOnly: true }}
            fullWidth
          />
        </div>

        <div className='overflow-x-auto border rounded'>
          <table className={tableStyles.table} style={{ tableLayout: 'fixed', fontSize: '12px' }}>
            <colgroup>
              <col style={{ width: '70px' }} />
              <col style={{ width: '310px' }} />
              <col style={{ width: '380px' }} />
              <col style={{ width: '160px' }} />
              <col style={{ width: '100px' }} />
              <col style={{ width: '100px' }} />
              <col style={{ width: '80px' }} />
              <col style={{ width: '200px' }} />
            </colgroup>
            <thead>
              <tr>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>No.</th>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>Título</th>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>Descripción</th>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>Prospecto</th>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>Fecha Inicio</th>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>Fecha Fin</th>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>Monto</th>
                <th style={{ fontSize: '12px', padding: '8px 10px' }}>Vendedor</th>
              </tr>
            </thead>
            <tbody>
              {citas.length === 0 ? (
                <tr>
                  <td colSpan={8} className='text-center'>
                    Sin citas para esta negociación.
                  </td>
                </tr>
              ) : (
                citas.map(c => (
                  <tr key={c.AppoimentId}>
                    <td style={{ padding: '8px 10px' }}>{c.AppoimentId}</td>
                    <td style={{ padding: '8px 10px' }}>
                      <div style={{ whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.3 }}>
                        {c.AppoimentTitle || '-'}
                      </div>
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.35 }}>
                        {c.Description || '-'}
                      </div>
                    </td>
                    <td style={{ padding: '8px 10px' }}>{c.ProspectName || '-'}</td>
                    <td style={{ padding: '8px 10px' }}>{formatDate(c.StarDate)}</td>
                    <td style={{ padding: '8px 10px' }}>{formatDate(c.EndDate)}</td>
                    <td style={{ padding: '8px 10px' }}>
                      {Number(c.Amount ?? 0) === 0 ? '-' : c.Amount}
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <div className='flex items-center gap-2'>
                        {c.SellerImage ? <CustomAvatar src={c.SellerImage} size={24} /> : null}
                        <Typography sx={{ fontSize: '12px' }}>{c.SellerName || '-'}</Typography>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </DialogContent>
      <DialogActions>
        <Button variant='contained' onClick={onClose}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CitaDetailsDialog
