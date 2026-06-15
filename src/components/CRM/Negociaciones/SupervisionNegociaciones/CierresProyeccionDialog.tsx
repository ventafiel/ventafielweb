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
  const totalMonto = cierres.reduce((acc, c) => acc + Number(c.amount ?? 0), 0)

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
        <Typography variant='h6'>Detalle de Cierres — {titulo}</Typography>
        <IconButton onClick={onClose} size='small'>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <div className='flex gap-4 mb-6 mt-4'>
          <TextField label='Período' value={titulo} disabled className='flex-1' />
          <TextField label='Cantidad de cierres' value={cierres.length} disabled className='flex-1' />
          <TextField label='Monto total' value={formatUSD(totalMonto)} disabled className='flex-1' />
        </div>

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
              {cierres.length === 0 ? (
                <tr>
                  <td colSpan={buildDealActions ? 8 : 7} className='text-center p-10 text-muted'>
                    No hay cierres en este período
                  </td>
                </tr>
              ) : (
                cierres.map(c => (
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
