'use client'

import { useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Radio from '@mui/material/Radio'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'

// Third-party Imports
import sweealert from 'sweetalert2'

// Types & Libs
import type { OrdenType } from '@/types/apps/Shopping/Ordenes'
import { NotificationSendUser } from '@/libs/Notifications/NotificationMain'

export interface DelayReason {
  id: string
  motivo: string
  mensaje: string
}

export const DELAY_REASONS: DelayReason[] = [
  {
    id: 'lluvia',
    motivo: 'Lluvia',
    mensaje: 'Por la lluvia, el repartidor tardará más en recoger tu pedido.'
  },
  {
    id: 'trafico',
    motivo: 'Tráfico',
    mensaje: 'Por el tráfico, el repartidor tardará más en llegar a la tienda.'
  },
  {
    id: 'demora_cocina',
    motivo: 'Demora en cocina',
    mensaje: 'Estamos tardando un poco más de lo previsto en preparar tu pedido.'
  },
  {
    id: 'repartidor_no_disponible',
    motivo: 'Repartidor no disponible',
    mensaje: 'Estamos buscando un repartidor para recoger tu pedido.'
  },
  {
    id: 'cambio_repartidor',
    motivo: 'Cambio de repartidor',
    mensaje: 'Estamos asignando otro repartidor para recoger tu pedido.'
  }
]

interface DialogNotificarRetrasoProps {
  open: boolean
  onClose: () => void
  order: (OrdenType & { MarketPlaceId?: number | null }) | null
  empresaIdFallback?: number
}

const DialogNotificarRetraso = ({
  open,
  onClose,
  order,
  empresaIdFallback
}: DialogNotificarRetrasoProps) => {
  const [selectedId, setSelectedId] = useState<string>('lluvia')
  const [loading, setLoading] = useState<boolean>(false)

  const handleSendNotification = async () => {
    if (!order) return

    // Validar que la orden tenga un cliente / usuario registrado
    const clienteId = Number(order.ClienteID)

    if (!clienteId || clienteId <= 0) {
      sweealert.fire({
        title: 'Cliente no identificado',
        text: 'Esta orden no tiene un usuario o cliente registrado asociado para recibir notificaciones.',
        icon: 'warning'
      })

      return
    }

    const selectedReason = DELAY_REASONS.find(r => r.id === selectedId) || DELAY_REASONS[0]

    // Determinar la empresa correcta: si proviene de un Marketplace, se notifica en el contexto del Marketplace
    const targetEmpresaId =
      Number(order.MarketPlaceId) > 0
        ? Number(order.MarketPlaceId)
        : Number(order.EmpresaID) > 0
          ? Number(order.EmpresaID)
          : Number(empresaIdFallback) || 0

    setLoading(true)

    try {
      // IMPORTANTE: Se envía única y exclusivamente al usuario de la compra (order.ClienteID)
      await NotificationSendUser({
        empresaId: targetEmpresaId,
        usuarioId: clienteId,
        title: `Retraso en tu pedido #${order.ID}`,
        body: selectedReason.mensaje,
        imageUrl: '',
        actionType: 'OrderStatus',
        orderId: order.ID
      })

      sweealert.fire({
        title: '¡Notificación enviada!',
        text: `Se notificó el retraso a ${order.Cliente || 'el cliente'} exitosamente.`,
        icon: 'success'
      })

      onClose()
    } catch (error: any) {
      console.error('Error enviando notificación de retraso:', error)
      sweealert.fire({
        title: 'Error',
        text: error?.message || 'No se pudo enviar la notificación de retraso al cliente.',
        icon: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth='sm'
      fullWidth
      aria-labelledby='dialog-notificar-retraso-title'
      PaperProps={{
        sx: {
          borderRadius: '16px',
          overflow: 'hidden',
          p: 0
        }
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          px: 3,
          pt: 3,
          pb: 2
        }}
      >
        <Box>
          <Typography id='dialog-notificar-retraso-title' variant='h5' sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
            Notificar retraso
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Pedido #{order?.ID || ''} · {order?.Cliente || 'Cliente'}
          </Typography>
        </Box>
        <IconButton
          aria-label='close'
          onClick={onClose}
          disabled={loading}
          size='small'
          sx={{
            color: 'text.secondary',
            '&:hover': { backgroundColor: 'action.hover' }
          }}
        >
          <i className='tabler-x text-2xl' />
        </IconButton>
      </Box>

      {/* Content Table / List */}
      <Box sx={{ px: 3, py: 1 }}>
        <Box
          sx={{
            border: theme => `1px solid ${theme.palette.divider}`,
            borderRadius: '12px',
            overflow: 'hidden'
          }}
        >
          {/* Header row */}
          <Box
            sx={{
              display: 'flex',
              backgroundColor: theme =>
                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#f8f9fa',
              borderBottom: theme => `1px solid ${theme.palette.divider}`,
              px: 2,
              py: 1.5
            }}
          >
            <Box sx={{ width: '38%' }}>
              <Typography variant='subtitle2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                Motivo del retraso
              </Typography>
            </Box>
            <Box sx={{ width: '62%' }}>
              <Typography variant='subtitle2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                Mensaje fijo para el cliente
              </Typography>
            </Box>
          </Box>

          {/* List items */}
          {DELAY_REASONS.map((item, index) => {
            const isSelected = selectedId === item.id
            const isLast = index === DELAY_REASONS.length - 1

            return (
              <Box
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  px: 2,
                  py: 1.5,
                  cursor: 'pointer',
                  backgroundColor: isSelected
                    ? theme =>
                        theme.palette.mode === 'dark'
                          ? 'rgba(115, 103, 240, 0.16)'
                          : '#F0EEFF'
                    : 'transparent',
                  borderBottom: isLast ? 'none' : theme => `1px solid ${theme.palette.divider}`,
                  transition: 'background-color 0.15s ease-in-out',
                  '&:hover': {
                    backgroundColor: isSelected
                      ? theme =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(115, 103, 240, 0.22)'
                            : '#E9E4FE'
                      : theme => theme.palette.action.hover
                  }
                }}
              >
                {/* Col 1: Radio + Motivo */}
                <Box sx={{ width: '38%', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Radio
                    checked={isSelected}
                    value={item.id}
                    name='delay-reason'
                    size='small'
                    sx={{
                      p: 0,
                      color: isSelected ? '#7367F0' : undefined,
                      '&.Mui-checked': {
                        color: '#7367F0'
                      }
                    }}
                  />
                  <Typography
                    variant='body2'
                    sx={{
                      fontWeight: 600,
                      color: isSelected ? 'primary.main' : 'text.primary'
                    }}
                  >
                    {item.motivo}
                  </Typography>
                </Box>

                {/* Col 2: Mensaje */}
                <Box sx={{ width: '62%' }}>
                  <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.4 }}>
                    {item.mensaje}
                  </Typography>
                </Box>
              </Box>
            )
          })}
        </Box>
      </Box>

      {/* Footer Actions */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 1.5,
          px: 3,
          pt: 2.5,
          pb: 3
        }}
      >
        <Button
          variant='outlined'
          onClick={onClose}
          disabled={loading}
          sx={{
            borderColor: theme => theme.palette.divider,
            color: 'text.primary',
            borderRadius: '8px',
            px: 2.5,
            py: 1,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              borderColor: 'text.secondary',
              backgroundColor: 'action.hover'
            }
          }}
        >
          Cancelar
        </Button>
        <Button
          variant='contained'
          onClick={handleSendNotification}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color='inherit' /> : null}
          sx={{
            backgroundColor: '#7367F0',
            borderRadius: '8px',
            px: 3,
            py: 1,
            textTransform: 'none',
            fontWeight: 600,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: '#6354e6',
              boxShadow: '0 4px 12px rgba(115, 103, 240, 0.4)'
            }
          }}
        >
          Enviar notificación
        </Button>
      </Box>
    </Dialog>
  )
}

export default DialogNotificarRetraso
