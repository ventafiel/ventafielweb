'use client'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Chip from '@mui/material/Chip'

import CustomAvatar from '@/@core/components/mui/Avatar'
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

const PresentacionesProyeccionDialog = ({ open, onClose, titulo, presentaciones, deals }: Props) => {
  const productByDealId = new Map<number, string>(
    deals.map(d => [d.number, d.product])
  )

  const phaseByDealId = new Map<number, string>(
    deals.map(d => [d.number, d.phase])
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
                <th className='text-center'>Etapa</th>
                <th className='text-center'>Producto</th>
                <th className='text-center'>Cantidad</th>
                <th className='text-right'>Monto</th>
                <th className='text-left'>Fecha creación</th>
              </tr>
            </thead>
            <tbody>
              {presentaciones.length === 0 ? (
                <tr>
                  <td colSpan={8} className='text-center p-10 text-muted'>
                    No hay presentaciones en este período
                  </td>
                </tr>
              ) : (
                presentaciones.map((p, i) => {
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
