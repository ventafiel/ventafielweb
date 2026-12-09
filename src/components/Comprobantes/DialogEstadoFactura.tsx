'use client'

import React, { useCallback, useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import Box from '@mui/material/Box'

import CustomChip from '@core/components/mui/Chip'
import DialogCloseButton from '@components/utils/DialogCloseButton'
import { GetComprobanteEstatus } from '@/libs/ComprobantesApi/ComprobantesRequest'

export interface ComprobanteEstatusResponse {
  encf?: string
  estado?: string
  fechaRecepcion?: string
  valor?: string
  secuenciaUtilizada?: boolean
}

interface DialogEstadoFacturaProps {
  open: boolean
  onClose: () => void
  rnc: string
  ncf: string
  encfTracker?: string | null
}

const renderEstadoChip = (estado?: string | null) => {
  if (!estado || !estado.toString().trim()) {
    return (
      <CustomChip round='true' size='small' variant='tonal' color='secondary' label='Sin estado' />
    )
  }

  const normalized = estado.toString().trim().toLowerCase()

  if (normalized.includes('condicional')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='info'
        icon={<i className='tabler-alert-circle text-xs' />}
        label='Aceptado condicional'
      />
    )
  }

  if (normalized.includes('aceptado') || normalized.includes('aprobado') || normalized.includes('vigente')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='success'
        icon={<i className='tabler-circle-check text-xs' />}
        label={estado}
      />
    )
  }

  if (normalized.includes('proceso') || normalized.includes('pendiente') || normalized.includes('enviado')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='warning'
        icon={<i className='tabler-clock text-xs' />}
        label={estado}
      />
    )
  }

  if (normalized.includes('rechazado') || normalized.includes('error') || normalized.includes('fallido')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='error'
        icon={<i className='tabler-alert-triangle text-xs' />}
        label={estado}
      />
    )
  }

  if (normalized.includes('anulado') || normalized.includes('cancelado')) {
    return (
      <CustomChip
        round='true'
        size='small'
        variant='tonal'
        color='secondary'
        icon={<i className='tabler-ban text-xs' />}
        label={estado}
      />
    )
  }

  return <CustomChip round='true' size='small' variant='tonal' color='primary' label={estado} />
}

const DialogEstadoFactura: React.FC<DialogEstadoFacturaProps> = ({ open, onClose, rnc, ncf, encfTracker }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [noStatus, setNoStatus] = useState(false)
  const [estatusData, setEstatusData] = useState<ComprobanteEstatusResponse | null>(null)

  const fetchEstatus = useCallback(async () => {
    const hasHttpTracker = typeof encfTracker === 'string' && encfTracker.trim().toLowerCase().startsWith('http')

    if (!hasHttpTracker) {
      setError(null)
      setEstatusData(null)
      setNoStatus(true)

      return
    }

    if (!rnc || !ncf) {
      setError('Falta el RNC de la empresa o el e-NCF del comprobante.')
      setNoStatus(false)
      setEstatusData(null)

      return
    }

    setLoading(true)
    setError(null)
    setNoStatus(false)

    try {
      const response = await GetComprobanteEstatus({ rnc, ncf })

      setEstatusData(response)
    } catch (err: any) {
      setEstatusData(null)

      if (typeof err?.status === 'number' && err.status !== 200) {
        setNoStatus(true)
      } else {
        setError(err instanceof Error ? err.message : 'No se pudo consultar el estado de la factura.')
      }
    } finally {
      setLoading(false)
    }
  }, [rnc, ncf, encfTracker])

  useEffect(() => {
    if (open) {
      fetchEstatus()
    } else {
      setError(null)
      setNoStatus(false)
      setEstatusData(null)
    }
  }, [open, fetchEstatus])

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='xs'
      fullWidth
      sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
    >
      <DialogCloseButton onClick={onClose} disableRipple>
        <i className='tabler-x' />
      </DialogCloseButton>

      <DialogTitle className='flex flex-col gap-1 pb-3'>
        <div className='flex items-center gap-2'>
          <i className='tabler-file-check text-[22px] text-primary' />
          <Typography variant='h5' component='span' className='font-semibold'>
            Estado de factura
          </Typography>
        </div>
        <Typography variant='body2' color='text.secondary'>
          Consulta de estatus del comprobante electrónico
        </Typography>
      </DialogTitle>

      <Divider />

      <DialogContent className='pt-5 pb-4'>
        {loading ? (
          <Box className='flex flex-col items-center justify-center py-6 gap-3'>
            <CircularProgress size={32} />
            <Typography variant='body2' color='text.secondary'>
              Consultando estado...
            </Typography>
          </Box>
        ) : noStatus ? (
          <Box className='flex flex-col items-center justify-center text-center py-5 px-2 gap-2'>
            <div className='flex items-center justify-center w-12 h-12 rounded-full bg-[var(--mui-palette-action-hover)] mb-1'>
              <i className='tabler-file-off text-[26px] text-textSecondary' />
            </div>
            <Typography variant='h6' className='font-semibold' color='text.primary'>
              Sin estados registrados
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Este comprobante aún no tiene envíos ni respuestas registradas por la DGII.
            </Typography>
            {ncf ? (
              <CustomChip round='true' size='small' variant='tonal' color='primary' label={ncf} className='mt-2' />
            ) : null}
          </Box>
        ) : error ? (
          <Alert severity='error' className='mb-1'>
            {error}
          </Alert>
        ) : estatusData ? (
          <div className='flex flex-col gap-3'>
            <div className='flex items-center justify-between gap-2 p-3 rounded border border-[var(--mui-palette-divider)] bg-[var(--mui-palette-action-hover)]'>
              <div className='flex flex-col'>
                <Typography variant='caption' color='text.secondary'>
                  e-NCF
                </Typography>
                <Typography className='font-semibold' color='primary.main'>
                  {estatusData.encf || ncf || '-'}
                </Typography>
              </div>
              {renderEstadoChip(estatusData.estado)}
            </div>

            <div className='flex items-center justify-between gap-2 py-1'>
              <Typography variant='body2' color='text.secondary'>
                Fecha de recepción
              </Typography>
              <Typography variant='body2' className='font-medium text-right' color='text.primary'>
                {estatusData.fechaRecepcion || '-'}
              </Typography>
            </div>

            <Divider />

            <div className='flex items-center justify-between gap-2 py-1'>
              <Typography variant='body2' color='text.secondary'>
                Secuencia utilizada
              </Typography>
              <CustomChip
                round='true'
                size='small'
                variant='tonal'
                color={estatusData.secuenciaUtilizada ? 'success' : 'secondary'}
                label={estatusData.secuenciaUtilizada ? 'Sí' : 'No'}
              />
            </div>

            {estatusData.valor && estatusData.valor.trim() !== '' ? (
              <>
                <Divider />
                <div className='flex flex-col gap-1 py-1'>
                  <Typography variant='body2' color='text.secondary'>
                    Detalle / Valor
                  </Typography>
                  <Typography variant='body2' className='font-medium break-words' color='text.primary'>
                    {estatusData.valor}
                  </Typography>
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </DialogContent>

      <Divider />

      <DialogActions className='px-5 py-3 flex justify-end gap-2'>
        {error ? (
          <Button variant='tonal' color='primary' size='small' onClick={fetchEstatus} disabled={loading}>
            Reintentar
          </Button>
        ) : null}
        <Button variant='contained' size='small' onClick={onClose}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogEstadoFactura
