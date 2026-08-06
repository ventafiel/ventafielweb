'use client'

import {
  Box,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  Typography
} from '@mui/material'
import { alpha } from '@mui/material/styles'

import { TIPO_CUPON_LABEL, estadoChip, type CuponRow } from './TableCupones'

type Props = {
  open: boolean
  onClose: () => void
  cupon: CuponRow | null
}

// Una fila de detalle: ícono + etiqueta a la izquierda, valor a la derecha.
const DetailRow = ({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
      <i className={icon} style={{ fontSize: 20 }} />
      <Typography variant='body2' color='text.secondary'>{label}</Typography>
    </Box>
    <Box sx={{ textAlign: 'right' }}>{children}</Box>
  </Box>
)

const CuponDetailDialog = ({ open, onClose, cupon }: Props) => {
  if (!cupon) return null

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='xs'
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}
    >
      {/* Banner con el color primario del tema */}
      <Box
        sx={{
          position: 'relative',
          p: 3,
          color: 'primary.contrastText',
          background: theme => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
        }}
      >
        <IconButton
          onClick={onClose}
          size='small'
          sx={{ position: 'absolute', top: 8, right: 8, color: 'inherit' }}
        >
          <i className='tabler-x' />
        </IconButton>

        <Typography variant='overline' sx={{ opacity: 0.8 }}>Cupón</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
          <i className='tabler-ticket' style={{ fontSize: 30 }} />
          <Typography variant='h5' fontWeight={700} sx={{ letterSpacing: 1 }}>
            {cupon.codigoCupon}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={2.5} divider={<Divider flexItem />}>
          <DetailRow icon='tabler-discount' label='Tipo'>
            <Typography variant='body2' fontWeight={600} color='text.primary'>
              {TIPO_CUPON_LABEL[cupon.tipoCupon] ?? cupon.tipoCupon}
            </Typography>
          </DetailRow>

          <DetailRow icon='tabler-tag' label='Descuento'>
            <Box
              component='span'
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 1.5,
                fontWeight: 700,
                color: 'primary.main',
                bgcolor: theme => alpha(theme.palette.primary.main, 0.12)
              }}
            >
              {cupon.descuento}
            </Box>
          </DetailRow>

          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
                <i className='tabler-chart-bar' style={{ fontSize: 20 }} />
                <Typography variant='body2' color='text.secondary'>Uso</Typography>
              </Box>
              <Typography variant='body2' fontWeight={600} color='text.primary'>{cupon.usoPorcentaje}%</Typography>
            </Box>
            <LinearProgress
              variant='determinate'
              value={cupon.usoPorcentaje}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          <DetailRow icon='tabler-calendar' label='Vigencia'>
            <Typography variant='body2' fontWeight={600} color='text.primary'>{cupon.vigencia}</Typography>
          </DetailRow>

          <DetailRow icon='tabler-circle-check' label='Estado'>
            {estadoChip(cupon.estado)}
          </DetailRow>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}

export default CuponDetailDialog
