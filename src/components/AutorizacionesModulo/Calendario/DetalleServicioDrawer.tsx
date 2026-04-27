'use client'

import React, { useState } from 'react'
import { rechazarSolicitudMedica } from '@/libs/Autorizaciones/AutorizacionesApi'
import Drawer from '@mui/material/Drawer'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles'
import PerfectScrollbar from 'react-perfect-scrollbar'

type Props = {
  open: boolean
  event: any | null
  onClose: () => void
}

const formatPrice = (value: number | null | undefined) => {
  if (value == null) return 'RD$0.00'

  return `RD$${Number(value).toFixed(2)}`
}

const getInitials = (name: string | null | undefined) => {
  if (!name) return '?'

  return name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()
}

const DetalleServicioDrawer = ({ open, event, onClose }: Props) => {
  const [comentario, setComentario] = useState('')
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  const ext = event?._def?.extendedProps ?? {}
  const title = event?._def?.title ?? event?.title ?? ''

  const nombrePaciente: string | null = ext.nombrePaciente ?? null
  const nombreDoctor: string | null = ext.nombreDoctor ?? null
  const especialidad: string | null = ext.especialidad ?? null
  const nombreServicio: string | null = ext.nombreServicio ?? title ?? null
  const precioServicio: number | null = ext.precioServicio ?? null
  const cedulaPaciente: string | null = ext.cedulaPaciente || null
  const estado: string | null = ext.estado ?? null

  const handleConfirmarCancelacion = async () => {
    const solicitudId = ext.idSolicitudMedica

    if (!solicitudId) return

    setLoading(true)

    try {
      await rechazarSolicitudMedica(solicitudId)
      setCancelDialogOpen(false)
      setSuccessOpen(true)
      onClose()
    } catch {
      // se puede conectar a un snackbar en el futuro
    } finally {
      setLoading(false)
    }
  }

  const ScrollWrapper = (isMobile ? Box : PerfectScrollbar) as React.ElementType

  return (
    <>
    <Drawer
      anchor='right'
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: ['100%', 400] } }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 4,
          py: 3
        }}
      >
        <Typography variant='h6'>Detalle del servicio</Typography>
        <IconButton onClick={onClose} size='small'>
          <i className='tabler-x' />
        </IconButton>
      </Box>

      <Divider />

      <ScrollWrapper
        {...(isMobile
          ? { sx: { flexGrow: 1, overflowY: 'auto' } }
          : { options: { wheelPropagation: false }, style: { flexGrow: 1 } })}
      >
        <Box sx={{ px: 4, py: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>

          {/* Nombre servicio / estado */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <i className='tabler-building-hospital' style={{ fontSize: 20 }} />
            <Box>
              <Typography variant='subtitle1' fontWeight={600}>
                {nombreServicio ?? '—'}
              </Typography>
              {estado && (
                <Typography variant='caption' color='text.secondary'>
                  {estado}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Doctor */}
          <Typography variant='subtitle2' fontWeight={700}>
            Doctor
          </Typography>
          <Divider />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}>
              {getInitials(nombreDoctor)}
            </Avatar>
            <Box>
              <Typography variant='body2' fontWeight={600}>
                {nombreDoctor ?? 'Sin asignar'}
              </Typography>
              {especialidad && (
                <Typography variant='caption' color='text.secondary'>
                  {especialidad}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Paciente */}
          <Typography variant='subtitle2' fontWeight={700}>
            Paciente
          </Typography>
          <Divider />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 40, height: 40, bgcolor: 'secondary.main' }}>
              {getInitials(nombrePaciente)}
            </Avatar>
            <Box>
              <Typography variant='body2' fontWeight={600}>
                {nombrePaciente ?? '—'}
              </Typography>
              {cedulaPaciente && (
                <Typography variant='caption' color='text.secondary'>
                  Cédula: {cedulaPaciente}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Información del servicio */}
          <Typography variant='subtitle2' fontWeight={700}>
            Información del Servicio
          </Typography>
          <Divider />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant='body2'>1x {nombreServicio ?? '—'}</Typography>
            <Typography variant='body2'>{formatPrice(precioServicio)}</Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant='body2' fontWeight={700}>
              Total pagado:
            </Typography>
            <Typography variant='body2' fontWeight={700}>
              {formatPrice(precioServicio)}
            </Typography>
          </Box>


          {/* Comentario */}
          <Typography variant='body2' color='text.secondary'>
            Comentario
          </Typography>
          <TextField
            multiline
            rows={4}
            fullWidth
            value={comentario}
            onChange={e => setComentario(e.target.value)}
            variant='outlined'
            size='small'
          />
        </Box>
      </ScrollWrapper>

      {/* Footer */}
      <Divider />
      <Box sx={{ px: 4, py: 3, display: 'flex', gap: 2 }}>
        <Button variant='contained' onClick={onClose}>
          Cerrar
        </Button>
        <Button variant='outlined' color='error' onClick={() => setCancelDialogOpen(true)}>
          Cancelar
        </Button>
      </Box>

      {/* Confirmación de cancelación */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Cancelar servicio
          <IconButton size='small' onClick={() => setCancelDialogOpen(false)}>
            <i className='tabler-x' />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant='body2'>
            ¿Estás seguro de que deseas cancelar este servicio? Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button variant='outlined' onClick={() => setCancelDialogOpen(false)}>
            Cerrar
          </Button>
          <Button variant='contained' color='error' disabled={loading} onClick={handleConfirmarCancelacion}>
            {loading ? 'Cancelando...' : 'Cancelar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Drawer>

    <Snackbar
      open={successOpen}
      autoHideDuration={4000}
      onClose={() => setSuccessOpen(false)}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert severity='success' variant='filled' onClose={() => setSuccessOpen(false)}>
        La solicitud fue rechazada correctamente.
      </Alert>
    </Snackbar>
    </>
  )
}

export default DetalleServicioDrawer
